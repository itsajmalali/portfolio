from datetime import date, datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, TimestampMixin, utcnow

PUBLISH_PUBLISHED = "published"
PUBLISH_DRAFT = "draft"


class AdminUser(Base, TimestampMixin):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    sessions: Mapped[list["AdminSession"]] = relationship(
        back_populates="admin_user",
        cascade="all, delete-orphan",
    )


class AdminSession(Base):
    __tablename__ = "admin_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    admin_user_id: Mapped[int] = mapped_column(
        ForeignKey("admin_users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ip_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    admin_user: Mapped[AdminUser] = relationship(back_populates="sessions")


class PersonalProfile(Base, TimestampMixin):
    __tablename__ = "personal_profile"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    short_name: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    professional_title: Mapped[str] = mapped_column(String(200), nullable=False)
    introduction: Mapped[str] = mapped_column(Text, nullable=False, default="")
    location: Mapped[str] = mapped_column(String(150), nullable=False, default="")
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    availability_status: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    availability_short: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    portrait_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    portrait_fallback_url: Mapped[str | None] = mapped_column(String(500), nullable=True)


class HeroContent(Base, TimestampMixin):
    __tablename__ = "hero_content"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    heading: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(250), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    profile_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    availability_indicator: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    show_availability: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    primary_cta_label: Mapped[str] = mapped_column(String(80), nullable=False, default="View Projects")
    primary_cta_href: Mapped[str] = mapped_column(String(255), nullable=False, default="#projects")
    secondary_cta_label: Mapped[str] = mapped_column(String(80), nullable=False, default="Download Resume")
    secondary_cta_href: Mapped[str] = mapped_column(String(255), nullable=False, default="/api/public/resume/download")
    tertiary_cta_label: Mapped[str] = mapped_column(String(80), nullable=False, default="Contact Me")
    tertiary_cta_href: Mapped[str] = mapped_column(String(255), nullable=False, default="#contact")
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False)


class AboutContent(Base, TimestampMixin):
    __tablename__ = "about_content"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    eyebrow: Mapped[str] = mapped_column(String(80), nullable=False, default="About")
    section_title: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    section_description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    lead_text: Mapped[str] = mapped_column(Text, nullable=False)
    body_paragraphs: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    pillars: Mapped[list[dict[str, str]]] = mapped_column(JSON, nullable=False, default=list)
    career_interests: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    degree_badge_label: Mapped[str] = mapped_column(String(100), nullable=False, default="B.E. CSE '27")
    internship_badge_label: Mapped[str] = mapped_column(String(100), nullable=False, default="Aakam360")
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False)


class SocialLink(Base, TimestampMixin):
    __tablename__ = "social_links"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    platform: Mapped[str] = mapped_column(String(60), nullable=False)
    label: Mapped[str] = mapped_column(String(120), nullable=False)
    handle: Mapped[str | None] = mapped_column(String(120), nullable=True)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    icon: Mapped[str] = mapped_column(String(40), nullable=False, default="link")
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False)


class Project(Base, TimestampMixin):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(200), unique=True, nullable=False, index=True)
    short_description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    tagline: Mapped[str] = mapped_column(Text, nullable=False, default="")
    detailed_description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    category: Mapped[str] = mapped_column(String(120), nullable=False, default="AI/ML")
    project_type: Mapped[str] = mapped_column(String(60), nullable=False, default="ai_ml")
    role: Mapped[str] = mapped_column(String(150), nullable=False, default="")
    status_label: Mapped[str] = mapped_column(String(80), nullable=False, default="Open Source")
    github_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    live_demo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    architecture_diagram_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    architecture_nodes: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    chart_data: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    dataset_description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    dataset_note_title: Mapped[str | None] = mapped_column(String(200), nullable=True)
    dataset_note_body: Mapped[str | None] = mapped_column(Text, nullable=True)
    model_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    approach: Mapped[str] = mapped_column(Text, nullable=False, default="")
    model_selection: Mapped[str] = mapped_column(Text, nullable=False, default="")
    challenges: Mapped[str] = mapped_column(Text, nullable=False, default="")
    results: Mapped[str] = mapped_column(Text, nullable=False, default="")
    deployment_notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    features: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    limitations: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_secondary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False, index=True)

    technologies: Mapped[list["ProjectTechnology"]] = relationship(
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectTechnology.display_order",
    )
    images: Mapped[list["ProjectImage"]] = relationship(
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectImage.display_order",
    )
    metrics: Mapped[list["ProjectMetric"]] = relationship(
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="ProjectMetric.display_order",
    )


class ProjectTechnology(Base):
    __tablename__ = "project_technologies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project: Mapped[Project] = relationship(back_populates="technologies")


class ProjectImage(Base):
    __tablename__ = "project_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    caption: Mapped[str | None] = mapped_column(String(255), nullable=True)
    alt_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_cover: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    project: Mapped[Project] = relationship(back_populates="images")


class ProjectMetric(Base):
    __tablename__ = "project_metrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    label: Mapped[str] = mapped_column(String(100), nullable=False)
    value: Mapped[str] = mapped_column(String(100), nullable=False)
    context: Mapped[str | None] = mapped_column(String(150), nullable=True)
    accent: Mapped[str] = mapped_column(String(20), default="blue", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project: Mapped[Project] = relationship(back_populates="metrics")


class SkillCategory(Base, TimestampMixin):
    __tablename__ = "skill_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    subtitle: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    icon: Mapped[str] = mapped_column(String(40), nullable=False, default="code")
    accent: Mapped[str] = mapped_column(String(20), nullable=False, default="blue")
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False)

    skills: Mapped[list["Skill"]] = relationship(
        back_populates="category",
        cascade="all, delete-orphan",
        order_by="Skill.display_order",
    )


class Skill(Base, TimestampMixin):
    __tablename__ = "skills"
    __table_args__ = (
        UniqueConstraint("category_id", "name", name="uq_skill_category_name"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    category_id: Mapped[int] = mapped_column(
        ForeignKey("skill_categories.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False)

    category: Mapped[SkillCategory] = relationship(back_populates="skills")


class Experience(Base, TimestampMixin):
    __tablename__ = "experiences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    company_name: Mapped[str] = mapped_column(String(160), nullable=False)
    job_title: Mapped[str] = mapped_column(String(160), nullable=False)
    employment_type: Mapped[str] = mapped_column(String(80), nullable=False, default="Internship")
    start_date: Mapped[str | None] = mapped_column(String(60), nullable=True)
    end_date: Mapped[str | None] = mapped_column(String(60), nullable=True)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    location: Mapped[str | None] = mapped_column(String(150), nullable=True)
    summary: Mapped[str] = mapped_column(Text, nullable=False, default="")
    responsibilities: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    technologies: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    company_logo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False, index=True)


class Education(Base, TimestampMixin):
    __tablename__ = "educations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    institution_name: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    institution_location: Mapped[str | None] = mapped_column(String(200), nullable=True)
    degree: Mapped[str] = mapped_column(String(200), nullable=False)
    department: Mapped[str | None] = mapped_column(String(160), nullable=True)
    study_mode: Mapped[str | None] = mapped_column(String(60), nullable=True)
    start_year: Mapped[str | None] = mapped_column(String(20), nullable=True)
    start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    graduation_year: Mapped[str] = mapped_column(String(40), nullable=False)
    expected_graduation_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    actual_completion_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    grade_or_cgpa: Mapped[str | None] = mapped_column(String(60), nullable=True)
    status: Mapped[str] = mapped_column(String(60), nullable=False, default="Pursuing")
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    relevant_coursework: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    institution_logo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False, index=True)

    @property
    def status_label(self) -> str:
        return self.status


class Certification(Base, TimestampMixin):
    __tablename__ = "certifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    issuing_organization: Mapped[str] = mapped_column(String(180), nullable=False)
    issue_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    certificate_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    certificate_pdf_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    verification_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    status_label: Mapped[str] = mapped_column(String(60), nullable=False, default="Completed")
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    publish_status: Mapped[str] = mapped_column(String(20), default=PUBLISH_PUBLISHED, nullable=False, index=True)


class ResumeVersion(Base, TimestampMixin):
    __tablename__ = "resume_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    version_label: Mapped[str] = mapped_column(String(120), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    storage_key: Mapped[str] = mapped_column(String(500), nullable=False)
    file_url: Mapped[str] = mapped_column(String(500), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False, default="application/pdf")
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)


class ContactMessage(Base, TimestampMixin):
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    sender_name: Mapped[str] = mapped_column(String(150), nullable=False)
    sender_email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    subject: Mapped[str] = mapped_column(String(220), nullable=False, default="Portfolio Inquiry")
    message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="unread", nullable=False, index=True)
    ip_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(500), nullable=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    archived_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"
    __table_args__ = (
        Index("ix_analytics_type_created", "event_type", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event_type: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    path: Mapped[str] = mapped_column(String(255), nullable=False, default="/")
    project_slug: Mapped[str | None] = mapped_column(String(200), nullable=True, index=True)
    referrer_host: Mapped[str | None] = mapped_column(String(200), nullable=True)
    visitor_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)


class WebsiteSettings(Base, TimestampMixin):
    __tablename__ = "website_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    site_title: Mapped[str] = mapped_column(String(200), nullable=False)
    seo_description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    favicon_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    og_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    section_visibility: Mapped[dict[str, bool]] = mapped_column(JSON, nullable=False, default=dict)
    section_order: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    ordering_modes: Mapped[dict[str, str]] = mapped_column(
        JSON,
        nullable=False,
        default=lambda: {
            "experiences": "auto",
            "educations": "auto",
            "certifications": "auto",
            "projects": "auto",
        },
    )
    footer_text: Mapped[str] = mapped_column(String(300), nullable=False, default="")
    internship_availability_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
