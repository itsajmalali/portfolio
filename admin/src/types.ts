export type PublishStatus = "draft" | "published";
export type MessageStatus = "unread" | "read" | "archived";
export type ProjectType = "ai_ml" | "software" | "other";
export type AccentColor = "blue" | "violet" | "cyan";

export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AuthStatus {
  authenticated: boolean;
  user: AdminUser | null;
}

export interface PersonalProfile {
  id?: number;
  full_name: string;
  short_name: string;
  professional_title: string;
  introduction: string;
  location: string;
  email: string;
  phone: string | null;
  availability_status: string;
  availability_short: string;
  portrait_url: string | null;
  portrait_fallback_url: string | null;
}

export interface HeroContent {
  id?: number;
  heading: string;
  subtitle: string;
  description: string;
  profile_image_url: string | null;
  availability_indicator: string;
  show_availability: boolean;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
  tertiary_cta_label: string;
  tertiary_cta_href: string;
  publish_status: PublishStatus;
}

export interface AboutPillar {
  label: string;
  detail: string;
}

export interface AboutContent {
  id?: number;
  eyebrow: string;
  section_title: string;
  section_description: string;
  lead_text: string;
  body_paragraphs: string[];
  pillars: AboutPillar[];
  career_interests: string[];
  degree_badge_label: string;
  internship_badge_label: string;
  publish_status: PublishStatus;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  handle: string | null;
  url: string;
  icon: string;
  display_order: number;
  is_visible: boolean;
  publish_status: PublishStatus;
}

export interface WebsiteSettings {
  id?: number;
  site_title: string;
  seo_description: string;
  favicon_url: string | null;
  og_image_url: string | null;
  section_visibility: Record<string, boolean>;
  section_order: string[];
  ordering_modes?: Record<string, "auto" | "manual">;
  footer_text: string;
  internship_availability_enabled: boolean;
}

export interface ProjectMetric {
  id?: number;
  label: string;
  value: string;
  context?: string | null;
  accent: AccentColor;
  display_order: number;
}

export interface ProjectImage {
  id?: number;
  image_url: string;
  caption?: string | null;
  alt_text?: string | null;
  is_cover: boolean;
  display_order: number;
}

export interface ProjectTechnology {
  id: number;
  name: string;
  display_order: number;
}

export interface ArchitectureNode {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: AccentColor;
}

export interface ChartBar {
  metric: string;
  singleStep: number;
  recursive: number;
  note: string;
}

export interface ProjectRecord {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  tagline: string;
  detailed_description: string;
  category: string;
  project_type: ProjectType;
  role: string;
  status_label: string;
  github_url: string | null;
  live_demo_url: string | null;
  thumbnail_url: string | null;
  architecture_diagram_url: string | null;
  architecture_nodes: ArchitectureNode[];
  chart_data: ChartBar[];
  dataset_description: string;
  dataset_note_title: string | null;
  dataset_note_body: string | null;
  model_name: string | null;
  approach: string;
  model_selection: string;
  challenges: string;
  results: string;
  deployment_notes: string;
  features: string[];
  limitations: string[];
  is_featured: boolean;
  is_secondary: boolean;
  display_order: number;
  publish_status: PublishStatus;
  technologies: ProjectTechnology[];
  metrics: ProjectMetric[];
  images: ProjectImage[];
  created_at: string;
  updated_at: string;
}

export interface SkillItem {
  id: number;
  category_id: number;
  name: string;
  display_order: number;
  is_visible: boolean;
  publish_status: PublishStatus;
}

export interface SkillCategoryRecord {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  icon: string;
  accent: AccentColor;
  display_order: number;
  is_visible: boolean;
  publish_status: PublishStatus;
  skills: SkillItem[];
}

export interface ExperienceRecord {
  id: number;
  company_name: string;
  job_title: string;
  employment_type: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  location: string | null;
  summary: string;
  responsibilities: string[];
  technologies: string[];
  company_logo_url: string | null;
  display_order: number;
  publish_status: PublishStatus;
  created_at?: string;
  updated_at?: string;
}

export interface EducationRecord {
  id: number;
  institution_name: string;
  institution_location: string | null;
  degree: string;
  department: string | null;
  study_mode: string | null;
  start_year: string | null;
  start_date: string | null;
  graduation_year: string;
  expected_graduation_date: string | null;
  actual_completion_date: string | null;
  grade_or_cgpa: string | null;
  status: "Pursuing" | "Completed" | "Discontinued";
  description: string;
  relevant_coursework: string[];
  institution_logo_url: string | null;
  display_order: number;
  publish_status: PublishStatus;
}

export interface CertificationRecord {
  id: number;
  title: string;
  issuing_organization: string;
  issue_date: string | null;
  description: string;
  certificate_image_url: string | null;
  certificate_pdf_url: string | null;
  verification_url: string | null;
  status_label: string;
  display_order: number;
  publish_status: PublishStatus;
}

export interface ResumeVersion {
  id: number;
  version_label: string;
  file_name: string;
  file_url: string;
  file_size_bytes: number;
  mime_type: string;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessageRecord {
  id: number;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  read_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardOverview {
  total_projects: number;
  published_projects: number;
  draft_projects: number;
  total_skills: number;
  total_certifications: number;
  total_contact_messages: number;
  unread_messages: number;
  portfolio_page_views: number;
  project_views: number;
  resume_downloads: number;
  contact_submissions: number;
  recently_updated: {
    entity_type: string;
    id: number;
    title: string;
    publish_status: string | null;
    updated_at: string;
  }[];
}

export interface AnalyticsSummary {
  granularity: "daily" | "weekly" | "monthly";
  totals: {
    page_views: number;
    project_views: number;
    resume_downloads: number;
    contact_submissions: number;
  };
  series: {
    period: string;
    page_views: number;
    project_views: number;
    resume_downloads: number;
    contact_submissions: number;
  }[];
  top_projects: {
    project_slug: string;
    views: number;
  }[];
}
