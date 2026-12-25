import { useEffect, type ReactNode } from "react";
import { usePortfolio } from "../context/PortfolioContext";
import HeroSection from "../components/HeroSection";
import AboutSection from "../components/AboutSection";
import SkillsSection from "../components/SkillsSection";
import ProjectsSection from "../components/ProjectsSection";
import ExperienceSection from "../components/ExperienceSection";
import EducationSection from "../components/EducationSection";
import CertificationsSection from "../components/CertificationsSection";
import ContactSection from "../components/ContactSection";

export default function Home() {
  const { profile, trackEvent } = usePortfolio();

  useEffect(() => {
    trackEvent("page_view", "/");
  }, [trackEvent]);

  const sections: Record<string, ReactNode> = {
    hero: <HeroSection key="hero" />,
    about: <AboutSection key="about" />,
    skills: <SkillsSection key="skills" />,
    projects: <ProjectsSection key="projects" />,
    experience: <ExperienceSection key="experience" />,
    education: <EducationSection key="education" />,
    certifications: <CertificationsSection key="certifications" />,
    contact: <ContactSection key="contact" />,
  };

  const order = profile.sectionOrder.length
    ? profile.sectionOrder
    : [
        "hero",
        "about",
        "skills",
        "projects",
        "experience",
        "education",
        "certifications",
        "contact",
      ];

  return (
    <>
      {order.map((key) =>
        profile.sectionVisibility[key] === false ? null : sections[key] ?? null
      )}
    </>
  );
}
