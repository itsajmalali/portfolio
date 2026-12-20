import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Github,
  Layers,
  Sparkles,
} from "lucide-react";
import { projects } from "../data/projects";
import ArchitectureDiagram from "./ArchitectureDiagram";
import MetricsChart from "./MetricsChart";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function ProjectsSection() {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const stockSense = projects[0];
  const studentPredictor = projects[1];
  const portfolioCard = projects[2];

  const toggleExpand = (slug: string) => {
    setExpandedSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-40 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.12),transparent_68%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Featured Projects"
            title="Applied AI/ML systems & experiments"
            description="Focused on end-to-end engineering, transparent evaluation metrics, and honest reporting of dataset constraints."
          />
        </Reveal>

        {/* Flagship Project: StockSense AI */}
        <Reveal delay={0.08} className="mt-12">
          <article className="glass-panel relative overflow-hidden rounded-3xl border border-blue-400/20 p-6 shadow-glow sm:p-8 lg:p-10">
            {/* Subtle corner wash */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.18),transparent_70%)] blur-2xl"
            />

            <div className="relative z-10">
              {/* Header row */}
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-cyan-300">
                      <Sparkles size={12} aria-hidden="true" />
                      {stockSense.category}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300">
                      {stockSense.status}
                    </span>
                  </div>

                  <h3
                    id="projects-heading"
                    className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                  >
                    {stockSense.title}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-slate-300">
                    {stockSense.description}
                  </p>

                  {/* Tech badges */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {stockSense.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 py-1 font-mono text-xs text-blue-100"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  {stockSense.githubUrl && (
                    <a
                      href={stockSense.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white transition hover:border-blue-400/50 hover:bg-blue-500/15"
                    >
                      <Github size={16} aria-hidden="true" />
                      <span>GitHub Repo</span>
                    </a>
                  )}
                  <Link
                    to={`/projects/${stockSense.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-glow transition hover:brightness-110"
                  >
                    <span>Full Case Study</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Verified metrics strip */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {stockSense.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-white/[0.07] bg-[#060913]/80 p-4"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                      {m.label}
                    </p>
                    <p
                      className={`mt-1.5 font-mono text-xl font-semibold sm:text-2xl ${
                        m.accent === "violet"
                          ? "text-violet-300"
                          : m.accent === "cyan"
                          ? "text-cyan-300"
                          : "text-blue-300"
                      }`}
                    >
                      {m.value}
                    </p>
                    {m.context && (
                      <p className="mt-1 truncate text-[11px] text-slate-500">
                        {m.context}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Architecture + Benchmark chart grid */}
              <div className="mt-6 grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  {stockSense.architecture && (
                    <ArchitectureDiagram
                      nodes={stockSense.architecture}
                      title="StockSense AI — System Architecture"
                    />
                  )}
                </div>
                <div className="lg:col-span-4">
                  {stockSense.chartData && (
                    <MetricsChart data={stockSense.chartData} />
                  )}
                </div>
              </div>

              {/* Features & Expandable engineering notes */}
              <div className="mt-6 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
                  {stockSense.features.slice(0, 4).map((feat) => (
                    <span key={feat} className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        size={13}
                        className="text-cyan-400"
                        aria-hidden="true"
                      />
                      {feat}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(stockSense.slug)}
                  aria-expanded={expandedSlug === stockSense.slug}
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium text-blue-300 transition hover:text-blue-200"
                >
                  <span>
                    {expandedSlug === stockSense.slug
                      ? "Hide quick breakdown"
                      : "Quick technical breakdown"}
                  </span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      expandedSlug === stockSense.slug ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {expandedSlug === stockSense.slug && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 grid gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 md:grid-cols-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-blue-300">
                          Problem
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {stockSense.caseStudy.problem}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-violet-300">
                          Modeling Approach
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {stockSense.caseStudy.approach}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-300">
                          Deployment Architecture
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {stockSense.caseStudy.deployment}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </article>
        </Reveal>

        {/* Secondary featured row: Student Performance Predictor + Portfolio Platform */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Student Performance Predictor */}
          <Reveal delay={0.12} className="lg:col-span-7">
            <article className="glass-panel glass-panel-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-violet-300">
                    {studentPredictor.category}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {studentPredictor.status}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                  {studentPredictor.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {studentPredictor.description}
                </p>

                {/* Metrics */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {studentPredictor.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-white/[0.07] bg-[#060913]/80 p-3.5"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {m.label}
                      </p>
                      <p className="mt-1 font-mono text-xl font-semibold text-white">
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Honest dataset caveat */}
                {studentPredictor.datasetNote && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3.5">
                    <AlertTriangle
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                    <p className="text-xs leading-relaxed text-amber-100/90">
                      <strong className="font-semibold text-amber-200">
                        {studentPredictor.datasetNote.title}:
                      </strong>{" "}
                      {studentPredictor.datasetNote.body}
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  {studentPredictor.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-5">
                <span className="font-mono text-[11px] text-slate-500">
                  Python modeling workflow
                </span>
                <Link
                  to={`/projects/${studentPredictor.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-300 transition hover:text-blue-200"
                >
                  <span>Read Case Study</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>

          {/* Portfolio Engineering Card */}
          <Reveal delay={0.16} className="lg:col-span-5">
            <article className="glass-panel glass-panel-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-300">
                    <Layers size={11} className="text-cyan-400" aria-hidden="true" />
                    Web Engineering
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {portfolioCard.status}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                  {portfolioCard.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {portfolioCard.description}
                </p>

                <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                  {portfolioCard.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-blue-400"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-2">
                  {portfolioCard.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
                {portfolioCard.githubUrl && (
                  <a
                    href={portfolioCard.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-white"
                  >
                    <Github size={15} aria-hidden="true" />
                    <span>Source</span>
                  </a>
                )}
                <Link
                  to={`/projects/${portfolioCard.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-300 transition hover:text-blue-200"
                >
                  <span>Case Study</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
