import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Github, Linkedin, Mail } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";

const SECTION_LABELS: Record<string, { id: string; label: string }> = {
  hero: { id: "home", label: "Home" },
  about: { id: "about", label: "About" },
  skills: { id: "skills", label: "Skills" },
  projects: { id: "projects", label: "Projects" },
  experience: { id: "experience", label: "Experience" },
  education: { id: "education", label: "Education" },
  certifications: { id: "certifications", label: "Certifications" },
  contact: { id: "contact", label: "Contact" },
};

export default function Footer() {
  const { profile } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();

  const links = useMemo(() => {
    const order = profile.sectionOrder.length
      ? profile.sectionOrder
      : Object.keys(SECTION_LABELS);
    return order
      .filter((k) => SECTION_LABELS[k] && profile.sectionVisibility[k] !== false)
      .map((k) => SECTION_LABELS[k]);
  }, [profile.sectionOrder, profile.sectionVisibility]);

  const handleLink = (id: string) => {
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[#E3E0D7] bg-[#F2F0EA]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-lg font-bold text-[#202C3B]">
              {profile.name}
            </p>
            <p className="mt-1 text-sm text-[#526071]">
              {profile.title} · {profile.location}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#526071]">
              {links.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleLink(item.id)}
                    className="transition hover:text-[#294F78]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D0C5] bg-white text-[#526071] transition hover:border-[#294F78]/50 hover:text-[#294F78]"
            >
              <Github size={16} aria-hidden="true" />
            </a>
            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D0C5] bg-white text-[#526071] transition hover:border-[#294F78]/50 hover:text-[#294F78]"
              >
                <Linkedin size={16} aria-hidden="true" />
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D0C5] bg-white text-[#526071] transition hover:border-[#294F78]/50 hover:text-[#294F78]"
            >
              <Mail size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#E3E0D7] pt-6 text-xs text-[#526071] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <p className="font-mono text-[11px]">{profile.footerText}</p>
        </div>
      </div>
    </footer>
  );
}
