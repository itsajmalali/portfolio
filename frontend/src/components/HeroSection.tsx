import { motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  TrendingUp,
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import NeuralCanvas from "./NeuralCanvas";

export default function HeroSection() {
  const { profile, projects } = usePortfolio();
  const featured = projects.find((p) => p.slug === "stocksense-ai") ?? projects.find((p) => p.featured) ?? projects[0];

  const scrollTo = (href: string) => {
    if (href.startsWith("#")) {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.location.href = href;
  };

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-[calc(100vh-4.5rem)] items-center overflow-hidden pb-16 pt-28 sm:pb-24 sm:pt-32"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="grid-mask pointer-events-none absolute inset-0 bg-editorial-grid bg-[size:56px_56px]"
      />

      {/* Restrained editorial node graph */}
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <NeuralCanvas />
      </div>

      {/* Gentle bottom transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F8F7F3] to-transparent"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial introduction */}
        <div className="lg:col-span-7">
          {profile.showAvailability && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#CBD8CB] bg-[#E9EFE9] px-3.5 py-1.5 text-[#2E4D36]"
            >
              <span className="h-2 w-2 rounded-full bg-[#3E6B48]" />
              <span className="font-mono text-[11px] font-medium tracking-[0.06em]">
                {profile.availabilityShort}
              </span>
              <span className="text-[#8CA38F]" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-xs text-[#3F5C44]">
                <MapPin size={12} aria-hidden="true" />
                {profile.location}
              </span>
            </motion.div>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-4xl font-bold leading-[1.14] text-[#202C3B] sm:text-5xl lg:text-[3.5rem]"
          >
            {profile.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 text-lg font-medium text-[#294F78] sm:text-xl"
          >
            {profile.title}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl text-base leading-[1.72] text-[#526071] sm:text-[17px]"
          >
            {profile.heroSupporting}
          </motion.p>

          {/* Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollTo(profile.heroCtas.primaryHref)}
              className="group inline-flex items-center gap-2 rounded-lg bg-[#294F78] px-5 py-2.5 text-sm font-medium text-white shadow-subtle transition hover:bg-[#1F3E60] active:scale-[0.98]"
            >
              <span>{profile.heroCtas.primaryLabel}</span>
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>

            <button
              type="button"
              onClick={() => scrollTo(profile.heroCtas.tertiaryHref)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4D0C5] bg-white px-5 py-2.5 text-sm font-medium text-[#202C3B] transition hover:border-[#294F78]/45 hover:bg-[#F8F7F3] active:scale-[0.98]"
            >
              <span>{profile.heroCtas.tertiaryLabel}</span>
            </button>

            <a
              href={profile.resumePath}
              download="Ajmal-Panthalan-Resume.pdf"
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#294F78] underline decoration-[#294F78]/30 underline-offset-4 transition hover:text-[#1F3E60] hover:decoration-[#294F78]"
            >
              <Download size={15} aria-hidden="true" />
              <span>{profile.heroCtas.secondaryLabel}</span>
            </a>
          </motion.div>

          {/* Social links */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-3 border-t border-[#E3E0D7] pt-6 text-sm text-[#526071]"
          >
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-[#E3E0D7] bg-white px-3 py-1.5 text-xs font-medium text-[#202C3B] transition hover:border-[#294F78]/40 hover:text-[#294F78]"
            >
              <Github size={14} aria-hidden="true" />
              <span>github.com/{profile.githubHandle}</span>
            </a>

            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#E3E0D7] bg-white px-3 py-1.5 text-xs font-medium text-[#202C3B] transition hover:border-[#294F78]/40 hover:text-[#294F78]"
              >
                <Linkedin size={14} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            )}

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-md border border-[#E3E0D7] bg-white px-3 py-1.5 text-xs font-medium text-[#202C3B] transition hover:border-[#294F78]/40 hover:text-[#294F78]"
            >
              <Mail size={14} aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
          </motion.div>
        </div>

        {/* Right visual: calm editorial forecasting artifact */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="editorial-card mx-auto max-w-md overflow-hidden rounded-2xl p-6 lg:ml-auto lg:mr-0">
            <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-4">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#526071]">
                  Research &amp; Engineering Snapshot
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#202C3B]">
                  {featured?.title ?? "Applied ML Systems"}
                </p>
              </div>
              <span className="rounded-md bg-[#E8EEF5] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#294F78]">
                {profile.degreeBadgeLabel}
              </span>
            </div>

            {/* Subtle editorial time-series diagram */}
            <div className="my-5 rounded-xl border border-[#ECEAE3] bg-[#F8F7F3] p-4">
              <svg
                viewBox="0 0 320 132"
                className="h-32 w-full"
                role="img"
                aria-label="Illustrative time-series demand forecasting diagram"
              >
                <defs>
                  <linearGradient id="editorialArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#294F78" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#294F78" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[28, 62, 96].map((gy) => (
                  <line
                    key={gy}
                    x1="8"
                    y1={gy}
                    x2="312"
                    y2={gy}
                    stroke="#D8D4C9"
                    strokeDasharray="3 4"
                  />
                ))}

                <path
                  d="M12 96 C 46 88, 64 66, 94 70 C 124 74, 142 46, 174 52 C 198 56, 210 38, 224 42 L224 118 L12 118 Z"
                  fill="url(#editorialArea)"
                />
                <path
                  d="M12 96 C 46 88, 64 66, 94 70 C 124 74, 142 46, 174 52 C 198 56, 210 38, 224 42"
                  fill="none"
                  stroke="#294F78"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M224 42 C 250 48, 268 28, 308 24"
                  fill="none"
                  stroke="#4B6E52"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />

                <line
                  x1="224"
                  y1="14"
                  x2="224"
                  y2="118"
                  stroke="#8C99A6"
                  strokeDasharray="3 3"
                />
                <text
                  x="14"
                  y="19"
                  fill="#526071"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  LAG FEATURES
                </text>
                <text
                  x="230"
                  y="19"
                  fill="#3E6B48"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  FORECAST
                </text>

                <circle cx="94" cy="70" r="3" fill="#294F78" />
                <circle cx="174" cy="52" r="3" fill="#294F78" />
                <circle cx="224" cy="42" r="4" fill="#FFFFFF" stroke="#294F78" strokeWidth="2.2" />
                <circle cx="308" cy="24" r="3.2" fill="#3E6B48" />
              </svg>
            </div>

            {featured && featured.metrics.length > 0 && (
              <div className="rounded-xl border border-[#ECEAE3] bg-[#FFFFFF] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202C3B]">
                    <TrendingUp size={14} className="text-[#294F78]" aria-hidden="true" />
                    Benchmark Metrics
                  </span>
                  <span className="truncate font-mono text-[10px] text-[#526071]">
                    {featured.modelName || "HistGradientBoosting"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {featured.metrics
                    .filter((m) => m.label.toLowerCase() !== "model")
                    .slice(0, 2)
                    .map((m) => (
                      <div
                        key={m.label}
                        className="rounded-lg bg-[#F8F7F3] px-3 py-2"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                          {m.label}
                        </p>
                        <p className="mt-0.5 font-mono text-lg font-semibold text-[#202C3B]">
                          {m.value}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(featured?.stack.slice(0, 5) ?? ["Python", "Scikit-learn", "FastAPI", "React.js", "SQL"]).map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 font-mono text-[11px] text-[#526071]"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
