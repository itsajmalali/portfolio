from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

PublishStatus = Literal["draft", "published"]
MessageStatus = Literal["unread", "read", "archived"]
ProjectType = Literal["ai_ml", "software", "other"]
AccentColor = Literal["blue", "violet", "cyan"]
EventType = Literal["page_view", "project_view", "resume_download", "contact_submit"]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)


class AdminUserOut(ORMModel):
    id: int
    email: EmailStr
    full_name: str
    is_active: bool
    last_login_at: datetime | None = None
    created_at: datetime


class AuthStatusOut(BaseModel):
    authenticated: bool
    user: AdminUserOut | None = None


# ---------------------------------------------------------------------------
# Personal Profile, Hero, About, Social Links, Settings
# ---------------------------------------------------------------------------

class PersonalProfileBase(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    short_name: str = Field(default="", max_length=80)
    professional_title: str = Field(min_length=1, max_length=200)
    introduction: str = Field(default="")
    location: str = Field(default="", max_length=150)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=50)
    availability_status: str = Field(default="", max_length=200)
    availability_short: str = Field(default="", max_length=100)
    portrait_url: str | None = Field(default=None, max_length=500)
    portrait_fallback_url: str | None = Field(default=None, max_length=500)


class PersonalProfileOut(PersonalProfileBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class HeroContentBase(BaseModel):
    heading: str = Field(min_length=1, max_length=200)
    subtitle: str = Field(min_length=1, max_length=250)
    description: str = Field(min_length=1)
    profile_image_url: str | None = Field(default=None, max_length=500)
    availability_indicator: str = Field(default="", max_length=120)
    show_availability: bool = True
    primary_cta_label: str = Field(default="View Projects", max_length=80)
    primary_cta_href: str = Field(default="#projects", max_length=255)
    secondary_cta_label: str = Field(default="Download Resume", max_length=80)
    secondary_cta_href: str = Field(default="/api/public/resume/download", max_length=255)
    tertiary_cta_label: str = Field(default="Contact Me", max_length=80)
    tertiary_cta_href: str = Field(default="#contact", max_length=255)
    publish_status: PublishStatus = "published"


class HeroContentOut(HeroContentBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class AboutPillar(BaseModel):
    label: str = Field(min_length=1, max_length=80)
    detail: str = Field(min_length=1, max_length=400)


class AboutContentBase(BaseModel):
    eyebrow: str = Field(default="About", max_length=80)
    section_title: str = Field(default="", max_length=200)
    section_description: str = Field(default="")
    lead_text: str = Field(min_length=1)
    body_paragraphs: list[str] = Field(default_factory=list)
    pillars: list[AboutPillar] = Field(default_factory=list)
    career_interests: list[str] = Field(default_factory=list)
    degree_badge_label: str = Field(default="B.E. CSE '27", max_length=100)
    internship_badge_label: str = Field(default="Aakam360", max_length=100)
    publish_status: PublishStatus = "published"


class AboutContentOut(AboutContentBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class SocialLinkBase(BaseModel):
    platform: str = Field(min_length=1, max_length=60)
    label: str = Field(min_length=1, max_length=120)
    handle: str | None = Field(default=None, max_length=120)
    url: str = Field(min_length=1, max_length=500)
    icon: str = Field(default="link", max_length=40)
    display_order: int = 0
    is_visible: bool = True
    publish_status: PublishStatus = "published"


class SocialLinkCreate(SocialLinkBase):
    pass


class SocialLinkUpdate(BaseModel):
    platform: str | None = Field(default=None, min_length=1, max_length=60)
    label: str | None = Field(default=None, min_length=1, max_length=120)
    handle: str | None = Field(default=None, max_length=120)
    url: str | None = Field(default=None, min_length=1, max_length=500)
    icon: str | None = Field(default=None, max_length=40)
    display_order: int | None = None
    is_visible: bool | None = None
    publish_status: PublishStatus | None = None


class SocialLinkOut(SocialLinkBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class WebsiteSettingsBase(BaseModel):
    site_title: str = Field(min_length=1, max_length=200)
    seo_description: str = Field(default="")
    favicon_url: str | None = Field(default=None, max_length=500)
    og_image_url: str | None = Field(default=None, max_length=500)
    section_visibility: dict[str, bool] = Field(default_factory=dict)
    section_order: list[str] = Field(default_factory=list)
    ordering_modes: dict[str, str] = Field(
        default_factory=lambda: {
            "experiences": "auto",
            "educations": "auto",
            "certifications": "auto",
            "projects": "auto",
        }
    )
    footer_text: str = Field(default="", max_length=300)
    internship_availability_enabled: bool = True


class WebsiteSettingsOut(WebsiteSettingsBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Projects
# ---------------------------------------------------------------------------

class ProjectMetricIn(BaseModel):
    label: str = Field(min_length=1, max_length=100)
    value: str = Field(min_length=1, max_length=100)
    context: str | None = Field(default=None, max_length=150)
    accent: AccentColor = "blue"
    display_order: int = 0


class ProjectMetricOut(ProjectMetricIn, ORMModel):
    id: int


class ProjectImageIn(BaseModel):
    image_url: str = Field(min_length=1, max_length=500)
    caption: str | None = Field(default=None, max_length=255)
    alt_text: str | None = Field(default=None, max_length=255)
    is_cover: bool = False
    display_order: int = 0


class ProjectImageOut(ProjectImageIn, ORMModel):
    id: int
    created_at: datetime


class ProjectTechnologyOut(ORMModel):
    id: int
    name: str
    display_order: int


class ProjectBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    slug: str = Field(min_length=1, max_length=200, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    short_description: str = Field(default="")
    tagline: str = Field(default="")
    detailed_description: str = Field(default="")
    category: str = Field(default="AI/ML", max_length=120)
    project_type: ProjectType = "ai_ml"
    role: str = Field(default="", max_length=150)
    status_label: str = Field(default="Open Source", max_length=80)
    github_url: str | None = Field(default=None, max_length=500)
    live_demo_url: str | None = Field(default=None, max_length=500)
    thumbnail_url: str | None = Field(default=None, max_length=500)
    architecture_diagram_url: str | None = Field(default=None, max_length=500)
    architecture_nodes: list[dict[str, Any]] = Field(default_factory=list)
    chart_data: list[dict[str, Any]] = Field(default_factory=list)
    dataset_description: str = Field(default="")
    dataset_note_title: str | None = Field(default=None, max_length=200)
    dataset_note_body: str | None = Field(default=None)
    model_name: str | None = Field(default=None, max_length=150)
    approach: str = Field(default="")
    model_selection: str = Field(default="")
    challenges: str = Field(default="")
    results: str = Field(default="")
    deployment_notes: str = Field(default="")
    features: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    is_featured: bool = False
    is_secondary: bool = False
    display_order: int = 0
    publish_status: PublishStatus = "draft"

    @field_validator("github_url", "live_demo_url", "thumbnail_url", "architecture_diagram_url", mode="before")
    @classmethod
    def empty_str_to_none(cls, value: Any) -> Any:
        if isinstance(value, str) and not value.strip():
            return None
        return value


class ProjectCreate(ProjectBase):
    technologies: list[str] = Field(default_factory=list)
    metrics: list[ProjectMetricIn] = Field(default_factory=list)
    images: list[ProjectImageIn] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    slug: str | None = Field(default=None, min_length=1, max_length=200, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    short_description: str | None = None
    tagline: str | None = None
    detailed_description: str | None = None
    category: str | None = Field(default=None, max_length=120)
    project_type: ProjectType | None = None
    role: str | None = Field(default=None, max_length=150)
    status_label: str | None = Field(default=None, max_length=80)
    github_url: str | None = Field(default=None, max_length=500)
    live_demo_url: str | None = Field(default=None, max_length=500)
    thumbnail_url: str | None = Field(default=None, max_length=500)
    architecture_diagram_url: str | None = Field(default=None, max_length=500)
    architecture_nodes: list[dict[str, Any]] | None = None
    chart_data: list[dict[str, Any]] | None = None
    dataset_description: str | None = None
    dataset_note_title: str | None = None
    dataset_note_body: str | None = None
    model_name: str | None = None
    approach: str | None = None
    model_selection: str | None = None
    challenges: str | None = None
    results: str | None = None
    deployment_notes: str | None = None
    features: list[str] | None = None
    limitations: list[str] | None = None
    is_featured: bool | None = None
    is_secondary: bool | None = None
    display_order: int | None = None
    publish_status: PublishStatus | None = None
    technologies: list[str] | None = None
    metrics: list[ProjectMetricIn] | None = None
    images: list[ProjectImageIn] | None = None


class ProjectOut(ProjectBase, ORMModel):
    id: int
    technologies: list[ProjectTechnologyOut] = Field(default_factory=list)
    metrics: list[ProjectMetricOut] = Field(default_factory=list)
    images: list[ProjectImageOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Skills & Categories
# ---------------------------------------------------------------------------

class SkillBase(BaseModel):
    category_id: int
    name: str = Field(min_length=1, max_length=120)
    display_order: int = 0
    is_visible: bool = True
    publish_status: PublishStatus = "published"


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    category_id: int | None = None
    name: str | None = Field(default=None, min_length=1, max_length=120)
    display_order: int | None = None
    is_visible: bool | None = None
    publish_status: PublishStatus | None = None


class SkillOut(SkillBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class SkillCategoryBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    slug: str = Field(min_length=1, max_length=120, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    subtitle: str = Field(default="", max_length=200)
    icon: str = Field(default="code", max_length=40)
    accent: AccentColor = "blue"
    display_order: int = 0
    is_visible: bool = True
    publish_status: PublishStatus = "published"


class SkillCategoryCreate(SkillCategoryBase):
    pass


class SkillCategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    slug: str | None = Field(default=None, min_length=1, max_length=120, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    subtitle: str | None = Field(default=None, max_length=200)
    icon: str | None = Field(default=None, max_length=40)
    accent: AccentColor | None = None
    display_order: int | None = None
    is_visible: bool | None = None
    publish_status: PublishStatus | None = None


class SkillCategoryOut(SkillCategoryBase, ORMModel):
    id: int
    skills: list[SkillOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Experience, Education, Certifications
# ---------------------------------------------------------------------------

class ExperienceBase(BaseModel):
    company_name: str = Field(min_length=1, max_length=160)
    job_title: str = Field(min_length=1, max_length=160)
    employment_type: str = Field(default="Internship", max_length=80)
    start_date: str | None = Field(default=None, max_length=60)
    end_date: str | None = Field(default=None, max_length=60)
    is_current: bool = False
    location: str | None = Field(default=None, max_length=150)
    summary: str = Field(default="")
    responsibilities: list[str] = Field(default_factory=list)
    technologies: list[str] = Field(default_factory=list)
    company_logo_url: str | None = Field(default=None, max_length=500)
    display_order: int = 0
    publish_status: PublishStatus = "published"


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(BaseModel):
    company_name: str | None = Field(default=None, min_length=1, max_length=160)
    job_title: str | None = Field(default=None, min_length=1, max_length=160)
    employment_type: str | None = Field(default=None, max_length=80)
    start_date: str | None = None
    end_date: str | None = None
    is_current: bool | None = None
    location: str | None = None
    summary: str | None = None
    responsibilities: list[str] | None = None
    technologies: list[str] | None = None
    company_logo_url: str | None = None
    display_order: int | None = None
    publish_status: PublishStatus | None = None


class ExperienceOut(ExperienceBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class EducationBase(BaseModel):
    institution_name: str = Field(default="", max_length=200)
    institution_location: str | None = Field(default=None, max_length=200)
    degree: str = Field(min_length=1, max_length=200)
    department: str | None = Field(default=None, max_length=160)
    study_mode: str | None = Field(default=None, max_length=60)
    start_year: str | None = Field(default=None, max_length=20)
    start_date: date | None = None
    graduation_year: str = Field(default="", max_length=40)
    expected_graduation_date: date | None = None
    actual_completion_date: date | None = None
    grade_or_cgpa: str | None = Field(default=None, max_length=60)
    status: Literal["Pursuing", "Completed", "Discontinued"] = "Pursuing"
    status_label: str | None = Field(default=None, max_length=60)
    description: str = Field(default="")
    relevant_coursework: list[str] = Field(default_factory=list)
    institution_logo_url: str | None = Field(default=None, max_length=500)
    display_order: int = 0
    publish_status: PublishStatus = "published"


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    institution_name: str | None = None
    institution_location: str | None = None
    degree: str | None = Field(default=None, min_length=1, max_length=200)
    department: str | None = None
    study_mode: str | None = None
    start_year: str | None = None
    start_date: date | None = None
    graduation_year: str | None = None
    expected_graduation_date: date | None = None
    actual_completion_date: date | None = None
    grade_or_cgpa: str | None = None
    status: Literal["Pursuing", "Completed", "Discontinued"] | None = None
    status_label: str | None = None
    description: str | None = None
    relevant_coursework: list[str] | None = None
    institution_logo_url: str | None = None
    display_order: int | None = None
    publish_status: PublishStatus | None = None


class EducationOut(EducationBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


class CertificationBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    issuing_organization: str = Field(min_length=1, max_length=180)
    issue_date: date | None = None
    description: str = Field(default="")
    certificate_image_url: str | None = Field(default=None, max_length=500)
    certificate_pdf_url: str | None = Field(default=None, max_length=500)
    verification_url: str | None = Field(default=None, max_length=500)
    status_label: str = Field(default="Completed", max_length=60)
    display_order: int = 0
    publish_status: PublishStatus = "published"


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    issuing_organization: str | None = Field(default=None, min_length=1, max_length=180)
    issue_date: date | None = None
    description: str | None = None
    certificate_image_url: str | None = None
    certificate_pdf_url: str | None = None
    verification_url: str | None = None
    status_label: str | None = None
    display_order: int | None = None
    publish_status: PublishStatus | None = None


class CertificationOut(CertificationBase, ORMModel):
    id: int
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Resumes
# ---------------------------------------------------------------------------

class ResumeVersionOut(ORMModel):
    id: int
    version_label: str
    file_name: str
    file_url: str
    file_size_bytes: int
    mime_type: str
    notes: str | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ResumeVersionUpdate(BaseModel):
    version_label: str | None = Field(default=None, min_length=1, max_length=120)
    notes: str | None = None


# ---------------------------------------------------------------------------
# Contact Messages
# ---------------------------------------------------------------------------

class ContactMessageCreate(BaseModel):
    sender_name: str = Field(min_length=2, max_length=150)
    sender_email: EmailStr
    subject: str = Field(default="Portfolio Inquiry", min_length=2, max_length=220)
    message: str = Field(min_length=10, max_length=5000)


class ContactMessageStatusUpdate(BaseModel):
    status: MessageStatus


class ContactMessageOut(ORMModel):
    id: int
    sender_name: str
    sender_email: EmailStr
    subject: str
    message: str
    status: MessageStatus
    read_at: datetime | None = None
    archived_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Analytics & Dashboard
# ---------------------------------------------------------------------------

class AnalyticsEventCreate(BaseModel):
    event_type: EventType
    path: str = Field(default="/", max_length=255)
    project_slug: str | None = Field(default=None, max_length=200)
    referrer: str | None = Field(default=None, max_length=500)


class ReorderRequest(BaseModel):
    ordered_ids: list[int] = Field(min_length=1)


class RecentlyUpdatedItem(BaseModel):
    entity_type: str
    id: int
    title: str
    publish_status: str | None = None
    updated_at: datetime


class DashboardOverviewOut(BaseModel):
    total_projects: int
    published_projects: int
    draft_projects: int
    total_skills: int
    total_certifications: int
    total_contact_messages: int
    unread_messages: int
    portfolio_page_views: int
    project_views: int
    resume_downloads: int
    contact_submissions: int
    recently_updated: list[RecentlyUpdatedItem]


class AnalyticsSeriesPoint(BaseModel):
    period: str
    page_views: int
    project_views: int
    resume_downloads: int
    contact_submissions: int


class TopProjectView(BaseModel):
    project_slug: str
    views: int


class AnalyticsSummaryOut(BaseModel):
    granularity: Literal["daily", "weekly", "monthly"]
    totals: dict[str, int]
    series: list[AnalyticsSeriesPoint]
    top_projects: list[TopProjectView]


class PublicPortfolioOut(BaseModel):
    profile: PersonalProfileOut | None
    hero: HeroContentOut | None
    about: AboutContentOut | None
    settings: WebsiteSettingsOut | None
    social_links: list[SocialLinkOut]
    skill_categories: list[SkillCategoryOut]
    projects: list[ProjectOut]
    experiences: list[ExperienceOut]
    educations: list[EducationOut]
    certifications: list[CertificationOut]
    active_resume: ResumeVersionOut | None
