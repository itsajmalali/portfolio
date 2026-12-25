import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Github,
  Layers,
  Sparkles,
} from "lucide-react";
import { usePortfolio, type LiveProject } from "../context/PortfolioContext";
import ArchitectureDiagram from "./ArchitectureDiagram";
import MetricsChart from "./MetricsChart";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function ProjectsSection() {
  const { projects } = usePortfolio();
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "ai_ml" | "software" | "other">("all");

  const hasMultipleTypes = useMemo(() => {
    const types = new Set(projects.map((p) => p.projectType || "ai_ml"));
    return types.size > 1;
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((p) => (p.projectType || "ai_ml") === filter);
  }, [projects, filter]);

  const flagship = useMemo<LiveProject | undefined>(() => {
    if (filter !== "all") return filtered.find((p) => p.featured);
    return projects.find((p) => p.slug === "stocksense-ai") ?? projects.find((p) => p.featured) ?? projects[0];
  }, [filter, filtered, projects]);

  const others = useMemo(
    () => filtered.filter((p) => p.slug !== flagship?.slug),
    [filtered, flagship]
  );

  const toggleExpand = (slug: string) => {
    setExpandedSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-section-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <SectionHeading
              eyebrow="Projects"
              title="Selected AI/ML & engineering work"
              description="End-to-end systems, reproducible evaluations, and transparent documentation of datasets and constraints."
              headingId="projects-section-heading"
            />
          </Reveal>

          {hasMultipleTypes && (
            <Reveal delay={0.05}>
              <div
                role="tablist"
                aria-label="Filter projects by type"
                className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E3E0D7] bg-white p-1"
              >
                {[
                  { id: "all", label: "All" },
                  { id: "ai_ml", label: "AI / ML" },
                  { id: "software", label: "Software" },
                ].map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(tab.id as "all" | "ai_ml" | "software")}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-[#294F78] text-white"
                          : "text-[#526071] hover:text-[#202C3B]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </Reveal>
          )}
        </div>

        {/* Flagship Project Card */}
        {flagship && (
          <Reveal delay={0.08} className="mt-12">
            <article className="editorial-card overflow-hidden rounded-2xl border border-[#CFDCEB] p-6 sm:p-8 lg:p-10">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E8EEF5] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#294F78]">
                      <Sparkles size={11} aria-hidden="true" />
                      {flagship.category}
                    </span>
                    <span className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 font-mono text-[10px] font-medium text-[#526071]">
                      {flagship.status}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold text-[#202C3B] sm:text-3xl lg:text-[2.15rem]">
                    {flagship.title}
                  </h3>

                  <p className="mt-3 text-[15px] leading-[1.7] text-[#526071] sm:text-base">
                    {flagship.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {flagship.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 font-mono text-xs text-[#202C3B]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  {flagship.githubUrl && (
                    <a
                      href={flagship.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-[#D4D0C5] bg-white px-4 py-2.5 text-sm font-medium text-[#202C3B] transition hover:border-[#294F78]/50 hover:text-[#294F78]"
                    >
                      <Github size={15} aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {flagship.liveDemoUrl && (
                    <a
                      href={flagship.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-[#D4D0C5] bg-white px-4 py-2.5 text-sm font-medium text-[#202C3B] transition hover:border-[#294F78]/50 hover:text-[#294F78]"
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      <span>Live Demo</span>
                    </a>
                  )}
                  <Link
                    to={`/projects/${flagship.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#294F78] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F3E60]"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {flagship.thumbnailUrl && (
                <div className="mt-7 aspect-[21/9] w-full overflow-hidden rounded-xl border border-[#ECEAE3] bg-[#F8F7F3]">
                  <img
                    src={flagship.thumbnailUrl}
                    alt={`${flagship.title} preview`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Metrics strip */}
              {flagship.metrics.length > 0 && (
                <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {flagship.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-[#ECEAE3] bg-[#F8F7F3] p-4"
                    >
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#526071]">
                        {m.label}
                      </p>
                      <p
                        className={`mt-1.5 font-mono text-xl font-semibold sm:text-2xl ${
                          m.accent === "violet"
                            ? "text-[#64486A]"
                            : m.accent === "cyan"
                            ? "text-[#355A3D]"
                            : "text-[#294F78]"
                        }`}
                      >
                        {m.value}
                      </p>
                      {m.context && (
                        <p className="mt-1 truncate text-[11px] text-[#526071]">
                          {m.context}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Interactive architecture & error comparison */}
              {(flagship.architecture?.length || flagship.chartData?.length) && (
                <div className="mt-6 grid gap-5 lg:grid-cols-12">
                  {flagship.architecture && flagship.architecture.length > 0 && (
                    <div className={flagship.chartData?.length ? "lg:col-span-8" : "lg:col-span-12"}>
                      <ArchitectureDiagram
                        nodes={flagship.architecture}
                        title={`${flagship.title} — System Architecture`}
                      />
                    </div>
                  )}
                  {flagship.chartData && flagship.chartData.length > 0 && (
                    <div className={flagship.architecture?.length ? "lg:col-span-4" : "lg:col-span-12"}>
                      <MetricsChart data={flagship.chartData} />
                    </div>
                  )}
                </div>
              )}

              {/* Footer strip + expandable quick breakdown */}
              <div className="mt-6 flex flex-col gap-4 border-t border-[#ECEAE3] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#526071]">
                  {flagship.features.slice(0, 4).map((feat) => (
                    <span key={feat} className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        size={13}
                        className="text-[#3E6B48]"
                        aria-hidden="true"
                      />
                      {feat}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(flagship.slug)}
                  aria-expanded={expandedSlug === flagship.slug}
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium text-[#294F78] transition hover:text-[#1F3E60]"
                >
                  <span>
                    {expandedSlug === flagship.slug
                      ? "Hide technical summary"
                      : "Quick technical summary"}
                  </span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      expandedSlug === flagship.slug ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {expandedSlug === flagship.slug && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 grid gap-5 rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] p-5 md:grid-cols-3">
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#294F78]">
                          Problem
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#526071]">
                          {flagship.caseStudy.problem}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64486A]">
                          Modeling Approach
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#526071]">
                          {flagship.caseStudy.approach}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#355A3D]">
                          Deployment Architecture
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#526071]">
                          {flagship.caseStudy.deployment}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          </Reveal>
        )}

        {/* Secondary Projects Grid */}
        {others.length > 0 && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {others.map((project, idx) => (
              <Reveal key={project.slug} delay={0.08 + idx * 0.04}>
                <article className="editorial-card editorial-card-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${
                          project.projectType === "software"
                            ? "bg-[#E9EFE9] text-[#355A3D]"
                            : "bg-[#F2EAF2] text-[#64486A]"
                        }`}
                      >
                        {project.projectType === "software" && (
                          <Layers size={11} aria-hidden="true" />
                        )}
                        {project.category}
                      </span>
                      <span className="font-mono text-[11px] text-[#526071]">
                        {project.status}
                      </span>
                    </div>

                    {project.thumbnailUrl && (
                      <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#ECEAE3] bg-[#F8F7F3]">
                        <img
                          src={project.thumbnailUrl}
                          alt={`${project.title} preview`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <h3 className="mt-4 font-display text-2xl font-bold text-[#202C3B]">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-[1.7] text-[#526071] sm:text-[15px]">
                      {project.description}
                    </p>

                    {project.metrics.length > 0 && (
                      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {project.metrics.slice(0, 3).map((m) => (
                          <div
                            key={m.label}
                            className="rounded-lg border border-[#ECEAE3] bg-[#F8F7F3] p-3"
                          >
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                              {m.label}
                            </p>
                            <p className="mt-1 font-mono text-lg font-semibold text-[#202C3B]">
                              {m.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {project.datasetNote && (
                      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E6D5B8] bg-[#FBF6EC] p-3.5">
                        <AlertTriangle
                          size={15}
                          className="mt-0.5 shrink-0 text-[#8A5A19]"
                          aria-hidden="true"
                        />
                        <p className="text-xs leading-relaxed text-[#6E4915]">
                          <strong className="font-semibold">
                            {project.datasetNote.title}:
                          </strong>{" "}
                          {project.datasetNote.body}
                        </p>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 font-mono text-[11px] text-[#526071]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE3] pt-4">
                    <div className="flex items-center gap-4">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526071] transition hover:text-[#202C3B]"
                        >
                          <Github size={15} aria-hidden="true" />
                          <span>Source</span>
                        </a>
                      )}
                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526071] transition hover:text-[#202C3B]"
                        >
                          <ExternalLink size={15} aria-hidden="true" />
                          <span>Demo</span>
                        </a>
                      )}
                    </div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#294F78] transition hover:text-[#1F3E60]"
                    >
                      <span>Read Case Study</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
