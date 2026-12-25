import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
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

export default function Navbar() {
  const { profile } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = useMemo(() => {
    const order = profile.sectionOrder.length
      ? profile.sectionOrder
      : Object.keys(SECTION_LABELS);
    return order
      .filter((key) => SECTION_LABELS[key] && profile.sectionVisibility[key] !== false)
      .map((key) => SECTION_LABELS[key]);
  }, [profile.sectionOrder, profile.sectionVisibility]);

  const isHomePage = location.pathname === "/";
  const activeSectionId = isHomePage
    ? activeId
    : location.pathname.startsWith("/projects")
    ? "projects"
    : "";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHomePage) return;

    const elements = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-22% 0px -60% 0px",
        threshold: [0.05, 0.2, 0.45],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHomePage, navItems]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (!isHomePage) {
      navigate(`/#${id}`);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "border-b border-[#E3E0D7] bg-[#F8F7F3]/95 backdrop-blur-md"
          : "border-b border-transparent bg-[#F8F7F3]/85 backdrop-blur-sm"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[#294F78] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#294F78]/20 bg-[#E8EEF5] font-display text-xs font-bold text-[#294F78] transition group-hover:border-[#294F78]/45">
            {initials || "A"}
          </span>
          <span className="font-display text-[15px] font-bold tracking-tight text-[#202C3B]">
            {profile.name}
          </span>
        </button>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "text-[#294F78]"
                      : "text-[#526071] hover:text-[#202C3B]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-[#294F78]"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <a
            href={profile.resumePath}
            download="Ajmal-Panthalan-Resume.pdf"
            className="hidden items-center gap-2 rounded-lg bg-[#294F78] px-4 py-2 text-[13px] font-medium text-white shadow-subtle transition hover:bg-[#1F3E60] active:scale-[0.98] sm:inline-flex"
          >
            <Download size={14} aria-hidden="true" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3E0D7] bg-white text-[#202C3B] transition hover:border-[#C5D1DE] lg:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[#E3E0D7] bg-white lg:hidden"
          >
            <div className="mx-auto max-w-7xl px-5 pb-5 pt-2 sm:px-8">
              <ul className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const isActive = activeSectionId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition ${
                          isActive
                            ? "bg-[#E8EEF5] text-[#294F78]"
                            : "text-[#526071] hover:bg-[#F8F7F3] hover:text-[#202C3B]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#294F78]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <a
                href={profile.resumePath}
                download="Ajmal-Panthalan-Resume.pdf"
                onClick={() => setMobileOpen(false)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#294F78] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F3E60]"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
