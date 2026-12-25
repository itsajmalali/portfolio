import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { profile as staticProfile, type SkillCategory } from "../data/profile";
import { projects as staticProjects, type ArchitectureNode, type ChartBar, type ProjectMetric } from "../data/projects";

export type LiveCertification = {
  id?: number;
  title: string;
  provider: string;
  issueDate?: string | null;
  status: string;
  description: string;
  certificateImageUrl?: string | null;
  certificatePdfUrl?: string | null;
  verificationUrl?: string | null;
};

export type LiveEducation = {
  id?: number;
  institutionName?: string;
  degree: string;
  field?: string;
  startYear?: string;
  graduation: string;
  gradeOrCgpa?: string;
  status: string;
  description: string;
  relevantCoursework: string[];
  institutionLogoUrl?: string | null;
};

export type LiveExperience = {
  id: string;
  role: string;
  company: string;
  type: string;
  period?: string;
  isCurrent?: boolean;
  location?: string;
  companyLogoUrl?: string | null;
  summary: string;
  responsibilities: string[];
  technologies: string[];
};

export type LiveProject = {
  slug: string;
  title: string;
  category: string;
  projectType?: string;
  featured?: boolean;
  secondary?: boolean;
  tagline: string;
  description: string;
  role: string;
  status: string;
  stack: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  thumbnailUrl?: string | null;
  architectureDiagramUrl?: string | null;
  images?: {
    imageUrl: string;
    caption?: string | null;
    altText?: string | null;
    isCover?: boolean;
  }[];
  modelName?: string | null;
  features: string[];
  metrics: ProjectMetric[];
  datasetNote?: {
    title: string;
    body: string;
  };
  chartData?: ChartBar[];
  architecture?: ArchitectureNode[];
  caseStudy: {
    problem: string;
    dataset: string;
    approach: string;
    modelSelection: string;
    challenges?: string;
    results: string;
    deployment: string;
    limitationsAndNext: string[];
  };
};

export type LivePortfolioProfile = {
  name: string;
  shortName: string;
  title: string;
  heroSupporting: string;
  location: string;
  availability: string;
  availabilityShort: string;
  showAvailability: boolean;
  email: string;
  phone: string | null;
  github: string;
  githubHandle: string;
  linkedin: string;
  socialLinks: {
    id: number;
    platform: string;
    label: string;
    handle: string | null;
    url: string;
    icon: string;
  }[];
  resumePath: string;
  portrait: string;
  portraitFallback: string;
  heroCtas: {
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    tertiaryLabel: string;
    tertiaryHref: string;
  };
  aboutEyebrow: string;
  aboutSectionTitle: string;
  aboutSectionDescription: string;
  aboutLead: string;
  aboutParagraphs: string[];
  degreeBadgeLabel: string;
  internshipBadgeLabel: string;
  focusAreas: string[];
  pillars: { label: string; detail: string }[];
  skillCategories: SkillCategory[];
  experience: LiveExperience[];
  education: LiveEducation[];
  certifications: LiveCertification[];
  footerText: string;
  sectionVisibility: Record<string, boolean>;
  sectionOrder: string[];
};

type ApiPublicPayload = {
  profile: {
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
  } | null;
  hero: {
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
  } | null;
  about: {
    eyebrow: string;
    section_title: string;
    section_description: string;
    lead_text: string;
    body_paragraphs: string[];
    pillars: { label: string; detail: string }[];
    career_interests: string[];
    degree_badge_label: string;
    internship_badge_label: string;
  } | null;
  settings: {
    site_title: string;
    seo_description: string;
    favicon_url: string | null;
    og_image_url: string | null;
    section_visibility: Record<string, boolean>;
    section_order: string[];
    footer_text: string;
    internship_availability_enabled: boolean;
  } | null;
  social_links: {
    id: number;
    platform: string;
    label: string;
    handle: string | null;
    url: string;
    icon: string;
  }[];
  skill_categories: {
    id: number;
    slug: string;
    name: string;
    subtitle: string;
    icon: string;
    accent: "blue" | "violet" | "cyan";
    skills: { id: number; name: string }[];
  }[];
  projects: {
    slug: string;
    title: string;
    category: string;
    project_type?: string;
    is_featured: boolean;
    is_secondary: boolean;
    tagline: string;
    short_description: string;
    detailed_description: string;
    role: string;
    status_label: string;
    github_url: string | null;
    live_demo_url: string | null;
    thumbnail_url: string | null;
    architecture_diagram_url: string | null;
    images?: {
      image_url: string;
      caption?: string | null;
      alt_text?: string | null;
      is_cover?: boolean;
    }[];
    model_name?: string | null;
    features: string[];
    metrics: { label: string; value: string; context?: string | null; accent?: "blue" | "violet" | "cyan" }[];
    dataset_description: string;
    dataset_note_title: string | null;
    dataset_note_body: string | null;
    approach: string;
    model_selection: string;
    challenges?: string;
    results: string;
    deployment_notes: string;
    limitations: string[];
    chart_data: ChartBar[];
    architecture_nodes: ArchitectureNode[];
    technologies: { name: string }[];
  }[];
  experiences: {
    id: number;
    job_title: string;
    company_name: string;
    employment_type: string;
    start_date: string | null;
    end_date: string | null;
    is_current?: boolean;
    location: string | null;
    company_logo_url?: string | null;
    summary: string;
    responsibilities: string[];
    technologies: string[];
  }[];
  educations: {
    id?: number;
    institution_name?: string;
    degree: string;
    department: string | null;
    start_year?: string | null;
    graduation_year: string;
    grade_or_cgpa?: string | null;
    status_label: string;
    description: string;
    relevant_coursework?: string[];
    institution_logo_url?: string | null;
  }[];
  certifications: {
    id?: number;
    title: string;
    issuing_organization: string;
    issue_date?: string | null;
    status_label: string;
    description: string;
    certificate_image_url?: string | null;
    certificate_pdf_url?: string | null;
    verification_url?: string | null;
  }[];
  active_resume: {
    id: number;
    file_url: string;
    file_name: string;
  } | null;
};

type PortfolioContextValue = {
  profile: LivePortfolioProfile;
  projects: LiveProject[];
  loading: boolean;
  error: string | null;
  source: "api" | "fallback";
  trackEvent: (
    eventType: "page_view" | "project_view" | "resume_download",
    path: string,
    projectSlug?: string
  ) => void;
};

const DEFAULT_SECTION_ORDER = [
  "hero",
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "certifications",
  "contact",
];

const DEFAULT_PROFILE: LivePortfolioProfile = {
  name: staticProfile.name,
  shortName: staticProfile.shortName,
  title: staticProfile.title,
  heroSupporting: staticProfile.heroSupporting,
  location: staticProfile.location,
  availability: staticProfile.availability,
  availabilityShort: staticProfile.availabilityShort,
  showAvailability: true,
  email: staticProfile.email,
  phone: null,
  github: staticProfile.github,
  githubHandle: staticProfile.githubHandle,
  linkedin: staticProfile.linkedin,
  socialLinks: [
    {
      id: -1,
      platform: "GitHub",
      label: `github.com/${staticProfile.githubHandle}`,
      handle: staticProfile.githubHandle,
      url: staticProfile.github,
      icon: "github",
    },
    {
      id: -2,
      platform: "Email",
      label: staticProfile.email,
      handle: staticProfile.email,
      url: `mailto:${staticProfile.email}`,
      icon: "mail",
    },
  ],
  resumePath: staticProfile.resumePath,
  portrait: staticProfile.portrait,
  portraitFallback: staticProfile.portraitFallback,
  heroCtas: {
    primaryLabel: "View Projects",
    primaryHref: "#projects",
    secondaryLabel: "Download Resume",
    secondaryHref: staticProfile.resumePath,
    tertiaryLabel: "Contact Me",
    tertiaryHref: "#contact",
  },
  aboutEyebrow: "About",
  aboutSectionTitle: "Engineering at the intersection of ML & software",
  aboutSectionDescription:
    "Combining computer science fundamentals, practical full-stack experience, and honest applied machine learning.",
  aboutLead: staticProfile.aboutLead,
  aboutParagraphs: [...staticProfile.aboutParagraphs],
  degreeBadgeLabel: "B.E. CSE '27",
  internshipBadgeLabel: "Cyber Square",
  focusAreas: [...staticProfile.focusAreas],
  pillars: staticProfile.pillars.map((p) => ({ ...p })),
  skillCategories: [...staticProfile.skillCategories],
  experience: staticProfile.experience.map((e) => ({ ...e })),
  education: staticProfile.education.map((edu) => ({
    ...edu,
    relevantCoursework: ["Compiler Design (NPTEL)"],
  })),
  certifications: staticProfile.coursework.map((c) => ({ ...c })),
  footerText: "Designed with clarity for applied AI/ML engineering.",
  sectionVisibility: {
    hero: true,
    about: true,
    skills: true,
    projects: true,
    experience: true,
    education: true,
    certifications: true,
    contact: true,
  },
  sectionOrder: DEFAULT_SECTION_ORDER,
};

const DEFAULT_PROJECTS: LiveProject[] = staticProjects.map((p) => ({
  ...p,
  projectType: p.secondary ? "software" : "ai_ml",
}));

const PortfolioContext = createContext<PortfolioContextValue>({
  profile: DEFAULT_PROFILE,
  projects: DEFAULT_PROJECTS,
  loading: false,
  error: null,
  source: "fallback",
  trackEvent: () => {},
});

const VALID_ICONS = new Set(["code", "brain", "chart", "server", "layout", "database", "wrench"]);

// eslint-disable-next-line react-refresh/only-export-components
export function mapApiProject(p: ApiPublicPayload["projects"][number]): LiveProject {
  return {
    slug: p.slug,
    title: p.title,
    category: p.category,
    projectType: p.project_type || "ai_ml",
    featured: p.is_featured,
    secondary: p.is_secondary,
    tagline: p.tagline,
    description: p.short_description,
    role: p.role,
    status: p.status_label,
    stack: p.technologies.map((t) => t.name),
    githubUrl: p.github_url || undefined,
    liveDemoUrl: p.live_demo_url || undefined,
    thumbnailUrl: p.thumbnail_url || null,
    architectureDiagramUrl: p.architecture_diagram_url || null,
    images: (p.images || []).map((img) => ({
      imageUrl: img.image_url,
      caption: img.caption || null,
      altText: img.alt_text || null,
      isCover: Boolean(img.is_cover),
    })),
    modelName: p.model_name || null,
    features: p.features || [],
    metrics: (p.metrics || []).map((m) => ({
      label: m.label,
      value: m.value,
      context: m.context || undefined,
      accent: m.accent || "blue",
    })),
    datasetNote:
      p.dataset_note_title && p.dataset_note_body
        ? { title: p.dataset_note_title, body: p.dataset_note_body }
        : undefined,
    chartData: p.chart_data?.length ? p.chart_data : undefined,
    architecture: p.architecture_nodes?.length ? p.architecture_nodes : undefined,
    caseStudy: {
      problem: p.detailed_description,
      dataset: p.dataset_description,
      approach: p.approach,
      modelSelection: p.model_selection,
      challenges: p.challenges || undefined,
      results: p.results,
      deployment: p.deployment_notes,
      limitationsAndNext: p.limitations || [],
    },
  };
}

function normalizeSectionOrder(raw?: string[]): string[] {
  const base = raw?.length ? [...raw] : [...DEFAULT_SECTION_ORDER];
  if (!base.includes("certifications")) {
    const eduIdx = base.indexOf("education");
    if (eduIdx >= 0) base.splice(eduIdx + 1, 0, "certifications");
    else base.push("certifications");
  }
  return base;
}

function formatPeriod(start?: string | null, end?: string | null, isCurrent?: boolean): string | undefined {
  if (start && isCurrent) return `${start} – Present`;
  if (start && end) return `${start} – ${end}`;
  if (isCurrent) return "Present";
  return start || end || undefined;
}

function mapPayload(data: ApiPublicPayload): { profile: LivePortfolioProfile; projects: LiveProject[] } {
  const githubLink = data.social_links.find(
    (l) => l.icon === "github" || l.platform.toLowerCase() === "github"
  );
  const linkedinLink = data.social_links.find(
    (l) => l.icon === "linkedin" || l.platform.toLowerCase() === "linkedin"
  );

  const mappedProfile: LivePortfolioProfile = {
    name: data.hero?.heading || data.profile?.full_name || staticProfile.name,
    shortName: data.profile?.short_name || staticProfile.shortName,
    title: data.hero?.subtitle || data.profile?.professional_title || staticProfile.title,
    heroSupporting:
      data.hero?.description || data.profile?.introduction || staticProfile.heroSupporting,
    location: data.profile?.location || staticProfile.location,
    availability: data.profile?.availability_status || staticProfile.availability,
    availabilityShort:
      data.hero?.availability_indicator ||
      data.profile?.availability_short ||
      staticProfile.availabilityShort,
    showAvailability:
      (data.hero?.show_availability ?? true) &&
      (data.settings?.internship_availability_enabled ?? true),
    email: data.profile?.email || staticProfile.email,
    phone: data.profile?.phone ?? null,
    github: githubLink?.url || staticProfile.github,
    githubHandle: githubLink?.handle || staticProfile.githubHandle,
    linkedin: linkedinLink?.url || "",
    socialLinks: data.social_links,
    resumePath: data.active_resume ? "/api/public/resume/download" : staticProfile.resumePath,
    portrait:
      data.profile?.portrait_url || data.hero?.profile_image_url || staticProfile.portrait,
    portraitFallback: data.profile?.portrait_fallback_url || staticProfile.portraitFallback,
    heroCtas: {
      primaryLabel: data.hero?.primary_cta_label || "View Projects",
      primaryHref: data.hero?.primary_cta_href || "#projects",
      secondaryLabel: data.hero?.secondary_cta_label || "Download Resume",
      secondaryHref: data.active_resume
        ? "/api/public/resume/download"
        : data.hero?.secondary_cta_href || staticProfile.resumePath,
      tertiaryLabel: data.hero?.tertiary_cta_label || "Contact Me",
      tertiaryHref: data.hero?.tertiary_cta_href || "#contact",
    },
    aboutEyebrow: data.about?.eyebrow || "About",
    aboutSectionTitle: data.about?.section_title || DEFAULT_PROFILE.aboutSectionTitle,
    aboutSectionDescription:
      data.about?.section_description || DEFAULT_PROFILE.aboutSectionDescription,
    aboutLead: data.about?.lead_text || staticProfile.aboutLead,
    aboutParagraphs: data.about?.body_paragraphs?.length
      ? data.about.body_paragraphs
      : [...staticProfile.aboutParagraphs],
    degreeBadgeLabel: data.about?.degree_badge_label || "B.E. CSE '27",
    internshipBadgeLabel: data.about?.internship_badge_label || "Cyber Square",
    focusAreas: data.about?.career_interests?.length
      ? data.about.career_interests
      : [...staticProfile.focusAreas],
    pillars: data.about?.pillars?.length ? data.about.pillars : DEFAULT_PROFILE.pillars,
    skillCategories: data.skill_categories.map((cat) => ({
      id: cat.slug,
      title: cat.name,
      subtitle: cat.subtitle,
      icon: (VALID_ICONS.has(cat.icon) ? cat.icon : "code") as SkillCategory["icon"],
      accent: cat.accent,
      skills: cat.skills.map((s) => s.name),
    })),
    experience: data.experiences.map((exp) => ({
      id: String(exp.id),
      role: exp.job_title,
      company: exp.company_name,
      type: exp.employment_type,
      period: formatPeriod(exp.start_date, exp.end_date, exp.is_current),
      isCurrent: Boolean(exp.is_current),
      location: exp.location || undefined,
      companyLogoUrl: exp.company_logo_url || null,
      summary: exp.summary,
      responsibilities: exp.responsibilities,
      technologies: exp.technologies,
    })),
    education: data.educations.map((edu) => ({
      id: edu.id,
      institutionName: edu.institution_name || undefined,
      degree: edu.degree,
      field: edu.department || undefined,
      startYear: edu.start_year || undefined,
      graduation: edu.graduation_year,
      gradeOrCgpa: edu.grade_or_cgpa || undefined,
      status: edu.status_label,
      description: edu.description,
      relevantCoursework: edu.relevant_coursework || [],
      institutionLogoUrl: edu.institution_logo_url || null,
    })),
    certifications: data.certifications.map((c) => ({
      id: c.id,
      title: c.title,
      provider: c.issuing_organization,
      issueDate: c.issue_date || null,
      status: c.status_label,
      description: c.description,
      certificateImageUrl: c.certificate_image_url || null,
      certificatePdfUrl: c.certificate_pdf_url || null,
      verificationUrl: c.verification_url || null,
    })),
    footerText: data.settings?.footer_text || DEFAULT_PROFILE.footerText,
    sectionVisibility: {
      ...DEFAULT_PROFILE.sectionVisibility,
      ...(data.settings?.section_visibility || {}),
    },
    sectionOrder: normalizeSectionOrder(data.settings?.section_order),
  };

  return { profile: mappedProfile, projects: data.projects.map(mapApiProject) };
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    profile: LivePortfolioProfile;
    projects: LiveProject[];
    loading: boolean;
    error: string | null;
    source: "api" | "fallback";
  }>({
    profile: DEFAULT_PROFILE,
    projects: DEFAULT_PROJECTS,
    loading: true,
    error: null,
    source: "fallback",
  });

  useEffect(() => {
    let active = true;
    fetch("/api/public/portfolio")
      .then((res) => {
        if (!res.ok) throw new Error("API unavailable");
        return res.json() as Promise<ApiPublicPayload>;
      })
      .then((payload) => {
        if (!active) return;
        const mapped = mapPayload(payload);
        if (payload.settings?.site_title) {
          document.title = payload.settings.site_title;
        }
        if (payload.settings?.seo_description) {
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute("content", payload.settings.seo_description);
        }
        if (payload.settings?.favicon_url) {
          const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
          if (icon) icon.href = payload.settings.favicon_url;
        }
        setState({
          profile: mapped.profile,
          projects: mapped.projects,
          loading: false,
          error: null,
          source: "api",
        });
      })
      .catch(() => {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: null,
          source: "fallback",
        }));
      });
    return () => {
      active = false;
    };
  }, []);

  const trackEvent = useMemo(
    () =>
      (
        eventType: "page_view" | "project_view" | "resume_download",
        path: string,
        projectSlug?: string
      ) => {
        fetch("/api/public/analytics/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: eventType,
            path,
            project_slug: projectSlug || null,
            referrer: document.referrer || null,
          }),
        }).catch(() => {});
      },
    []
  );

  const value = useMemo(() => ({ ...state, trackEvent }), [state, trackEvent]);

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  return useContext(PortfolioContext);
}
