from collections import defaultdict
from datetime import datetime, timedelta, timezone

from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session, selectinload

from app.models import (
    AboutContent,
    AnalyticsEvent,
    Certification,
    ContactMessage,
    Education,
    Experience,
    HeroContent,
    PersonalProfile,
    Project,
    ProjectImage,
    ProjectMetric,
    ProjectTechnology,
    ResumeVersion,
    Skill,
    SkillCategory,
    SocialLink,
    WebsiteSettings,
)


def get_public_portfolio(db: Session) -> dict:
    profile = db.scalar(select(PersonalProfile).order_by(PersonalProfile.id).limit(1))
    hero = db.scalar(
        select(HeroContent)
        .where(HeroContent.publish_status == "published")
        .order_by(HeroContent.id)
        .limit(1)
    )
    about = db.scalar(
        select(AboutContent)
        .where(AboutContent.publish_status == "published")
        .order_by(AboutContent.id)
        .limit(1)
    )
    site_settings = db.scalar(select(WebsiteSettings).order_by(WebsiteSettings.id).limit(1))
    social_links = list(
        db.scalars(
            select(SocialLink)
            .where(
                SocialLink.publish_status == "published",
                SocialLink.is_visible.is_(True),
            )
            .order_by(SocialLink.display_order, SocialLink.id)
        ).all()
    )
    raw_categories = list(
        db.scalars(
            select(SkillCategory)
            .options(selectinload(SkillCategory.skills))
            .where(
                SkillCategory.publish_status == "published",
                SkillCategory.is_visible.is_(True),
            )
            .order_by(SkillCategory.display_order, SkillCategory.id)
        ).all()
    )
    # Filter nested skills to only published & visible items without mutating ORM session objects
    skill_categories = []
    for cat in raw_categories:
        visible_skills = [
            s for s in cat.skills if s.publish_status == "published" and s.is_visible
        ]
        skill_categories.append(
            {
                "id": cat.id,
                "name": cat.name,
                "slug": cat.slug,
                "subtitle": cat.subtitle,
                "icon": cat.icon,
                "accent": cat.accent,
                "display_order": cat.display_order,
                "is_visible": cat.is_visible,
                "publish_status": cat.publish_status,
                "skills": visible_skills,
                "created_at": cat.created_at,
                "updated_at": cat.updated_at,
            }
        )

    projects = list(
        db.scalars(
            select(Project)
            .options(
                selectinload(Project.technologies),
                selectinload(Project.metrics),
                selectinload(Project.images),
            )
            .where(Project.publish_status == "published")
            .order_by(Project.display_order, Project.id)
        ).all()
    )
    experiences = list(
        db.scalars(
            select(Experience)
            .where(Experience.publish_status == "published")
            .order_by(Experience.display_order, Experience.id)
        ).all()
    )
    educations = list(
        db.scalars(
            select(Education)
            .where(Education.publish_status == "published")
            .order_by(Education.display_order, Education.id)
        ).all()
    )
    certifications = list(
        db.scalars(
            select(Certification)
            .where(Certification.publish_status == "published")
            .order_by(Certification.display_order, Certification.id)
        ).all()
    )
    active_resume = db.scalar(
        select(ResumeVersion).where(ResumeVersion.is_active.is_(True)).limit(1)
    )

    return {
        "profile": profile,
        "hero": hero,
        "about": about,
        "settings": site_settings,
        "social_links": social_links,
        "skill_categories": skill_categories,
        "projects": projects,
        "experiences": experiences,
        "educations": educations,
        "certifications": certifications,
        "active_resume": active_resume,
    }


def replace_project_children(
    db: Session,
    project: Project,
    *,
    technologies: list[str] | None = None,
    metrics: list[dict] | None = None,
    images: list[dict] | None = None,
) -> None:
    if technologies is not None:
        project.technologies.clear()
        db.flush()
        seen: set[str] = set()
        order = 0
        for raw in technologies:
            name = raw.strip()
            if not name or name.lower() in seen:
                continue
            seen.add(name.lower())
            project.technologies.append(
                ProjectTechnology(name=name, display_order=order)
            )
            order += 1

    if metrics is not None:
        project.metrics.clear()
        db.flush()
        for idx, m in enumerate(metrics):
            project.metrics.append(
                ProjectMetric(
                    label=m["label"],
                    value=m["value"],
                    context=m.get("context"),
                    accent=m.get("accent", "blue"),
                    display_order=m.get("display_order", idx),
                )
            )

    if images is not None:
        project.images.clear()
        db.flush()
        for idx, img in enumerate(images):
            project.images.append(
                ProjectImage(
                    image_url=img["image_url"],
                    caption=img.get("caption"),
                    alt_text=img.get("alt_text"),
                    is_cover=bool(img.get("is_cover", False)),
                    display_order=img.get("display_order", idx),
                )
            )


def get_dashboard_overview(db: Session) -> dict:
    total_projects = db.scalar(select(func.count(Project.id))) or 0
    published_projects = (
        db.scalar(select(func.count(Project.id)).where(Project.publish_status == "published")) or 0
    )
    draft_projects = total_projects - published_projects
    total_skills = db.scalar(select(func.count(Skill.id))) or 0
    total_certifications = db.scalar(select(func.count(Certification.id))) or 0
    total_contact_messages = db.scalar(select(func.count(ContactMessage.id))) or 0
    unread_messages = (
        db.scalar(
            select(func.count(ContactMessage.id)).where(ContactMessage.status == "unread")
        )
        or 0
    )

    event_counts = dict(
        db.execute(
            select(AnalyticsEvent.event_type, func.count(AnalyticsEvent.id)).group_by(
                AnalyticsEvent.event_type
            )
        ).all()
    )

    recent_items: list[dict] = []
    for proj in db.scalars(select(Project).order_by(desc(Project.updated_at)).limit(4)).all():
        recent_items.append(
            {
                "entity_type": "project",
                "id": proj.id,
                "title": proj.title,
                "publish_status": proj.publish_status,
                "updated_at": proj.updated_at,
            }
        )
    for exp in db.scalars(select(Experience).order_by(desc(Experience.updated_at)).limit(2)).all():
        recent_items.append(
            {
                "entity_type": "experience",
                "id": exp.id,
                "title": f"{exp.job_title} at {exp.company_name}",
                "publish_status": exp.publish_status,
                "updated_at": exp.updated_at,
            }
        )
    for cert in db.scalars(select(Certification).order_by(desc(Certification.updated_at)).limit(2)).all():
        recent_items.append(
            {
                "entity_type": "certification",
                "id": cert.id,
                "title": cert.title,
                "publish_status": cert.publish_status,
                "updated_at": cert.updated_at,
            }
        )
    for skill in db.scalars(select(Skill).order_by(desc(Skill.updated_at)).limit(2)).all():
        recent_items.append(
            {
                "entity_type": "skill",
                "id": skill.id,
                "title": skill.name,
                "publish_status": skill.publish_status,
                "updated_at": skill.updated_at,
            }
        )

    recent_items.sort(key=lambda item: item["updated_at"], reverse=True)

    return {
        "total_projects": total_projects,
        "published_projects": published_projects,
        "draft_projects": draft_projects,
        "total_skills": total_skills,
        "total_certifications": total_certifications,
        "total_contact_messages": total_contact_messages,
        "unread_messages": unread_messages,
        "portfolio_page_views": event_counts.get("page_view", 0),
        "project_views": event_counts.get("project_view", 0),
        "resume_downloads": event_counts.get("resume_download", 0),
        "contact_submissions": event_counts.get("contact_submit", 0),
        "recently_updated": recent_items[:8],
    }


def get_analytics_summary(db: Session, granularity: str = "daily") -> dict:
    now = datetime.now(timezone.utc)
    if granularity == "weekly":
        start = now - timedelta(weeks=11)
        bucket_keys = []
        for i in range(11, -1, -1):
            d = (now - timedelta(weeks=i)).isocalendar()
            bucket_keys.append(f"{d.year}-W{d.week:02d}")
        def to_bucket(dt: datetime) -> str:
            iso = dt.isocalendar()
            return f"{iso.year}-W{iso.week:02d}"
    elif granularity == "monthly":
        start = now - timedelta(days=365)
        bucket_keys = []
        y, m = now.year, now.month
        for _ in range(12):
            bucket_keys.append(f"{y:04d}-{m:02d}")
            m -= 1
            if m == 0:
                m = 12
                y -= 1
        bucket_keys.reverse()
        def to_bucket(dt: datetime) -> str:
            return f"{dt.year:04d}-{dt.month:02d}"
    else:
        granularity = "daily"
        start = now - timedelta(days=13)
        bucket_keys = [(now - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(13, -1, -1)]
        def to_bucket(dt: datetime) -> str:
            return dt.strftime("%Y-%m-%d")

    buckets: dict[str, dict[str, int]] = {
        k: {
            "page_views": 0,
            "project_views": 0,
            "resume_downloads": 0,
            "contact_submissions": 0,
        }
        for k in bucket_keys
    }
    totals = {
        "page_views": 0,
        "project_views": 0,
        "resume_downloads": 0,
        "contact_submissions": 0,
    }
    top_map: dict[str, int] = defaultdict(int)

    events = db.scalars(
        select(AnalyticsEvent).where(AnalyticsEvent.created_at >= start)
    ).all()

    field_map = {
        "page_view": "page_views",
        "project_view": "project_views",
        "resume_download": "resume_downloads",
        "contact_submit": "contact_submissions",
    }

    for ev in events:
        field = field_map.get(ev.event_type)
        if not field:
            continue
        totals[field] += 1
        dt = ev.created_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        key = to_bucket(dt)
        if key in buckets:
            buckets[key][field] += 1
        if ev.event_type == "project_view" and ev.project_slug:
            top_map[ev.project_slug] += 1

    series = [{"period": k, **buckets[k]} for k in bucket_keys]
    top_projects = [
        {"project_slug": slug, "views": count}
        for slug, count in sorted(top_map.items(), key=lambda pair: pair[1], reverse=True)[:8]
    ]

    return {
        "granularity": granularity,
        "totals": totals,
        "series": series,
        "top_projects": top_projects,
    }
