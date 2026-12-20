import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Github,
} from "lucide-react";
import { projects } from "../data/projects";
import ArchitectureDiagram from "../components/ArchitectureDiagram";
import MetricsChart from "../components/MetricsChart";

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-5 pt-28 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-400">
          404
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-white">
          Project not found
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          The requested case study does not exist or has moved.
        </p>
        <Link
          to="/#projects"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-blue-50"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Projects
        </Link>
      </section>
    );
  }

  const otherProjects = projects.filter((p) => p.slug !== project.slug);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative pb-24 pt-28 sm:pt-32"
    >
      {/* Ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[28rem] w-[58rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.16),rgba(139,92,246,0.08)_50%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
        {/* Breadcrumb */}
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Projects</span>
        </Link>

        {/* Header */}
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blue-300">
              {project.category}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300">
              {project.status}
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {project.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-blue-50"
              >
                <Github size={16} aria-hidden="true" />
                <span>View on GitHub</span>
              </a>
            )}
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs text-slate-300">
              Role: {project.role}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-xs text-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </header>

        {/* Dataset caveat banner if applicable */}
        {project.datasetNote && (
          <div className="mt-8 flex items-start gap-3.5 rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-5">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-amber-200">
                {project.datasetNote.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-amber-100/85">
                {project.datasetNote.body}
              </p>
            </div>
          </div>
        )}

        {/* Metrics grid */}
        <section aria-label="Evaluation metrics" className="mt-10">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="glass-panel rounded-2xl p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                  {m.label}
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-white">
                  {m.value}
                </p>
                {m.context && (
                  <p className="mt-1 text-[11px] text-slate-500">{m.context}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Architecture diagram */}
        {project.architecture && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-semibold text-white">
              Deployment &amp; Pipeline Architecture
            </h2>
            <ArchitectureDiagram
              nodes={project.architecture}
              title={`${project.title} — Interactive Pipeline`}
            />
          </section>
        )}

        {/* Metrics chart */}
        {project.chartData && (
          <section className="mt-6">
            <MetricsChart data={project.chartData} />
          </section>
        )}

        {/* Structured Case Study Narrative */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            { title: "The Problem", body: project.caseStudy.problem },
            { title: "Dataset & Preparation", body: project.caseStudy.dataset },
            { title: "Feature Engineering & Approach", body: project.caseStudy.approach },
            { title: "Model Selection", body: project.caseStudy.modelSelection },
            { title: "Evaluation Results", body: project.caseStudy.results },
            { title: "Deployment Architecture", body: project.caseStudy.deployment },
          ].map((block) => (
            <section key={block.title} className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-white">
                {block.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {block.body}
              </p>
            </section>
          ))}
        </div>

        {/* Key Features */}
        <section className="glass-panel mt-6 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-white">
            Key Capabilities
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {project.features.map((feat) => (
              <li
                key={feat}
                className="flex items-start gap-2.5 text-sm text-slate-300"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Limitations & Next Steps */}
        <section className="glass-panel mt-6 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-white">
            Honest Limitations &amp; Future Improvements
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
            {project.caseStudy.limitationsAndNext.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Explore other projects */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <h2 className="font-display text-lg font-semibold text-white">
            More Projects
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {otherProjects.map((other) => (
              <Link
                key={other.slug}
                to={`/projects/${other.slug}`}
                className="glass-panel glass-panel-hover group flex items-center justify-between rounded-2xl p-5"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                    {other.category}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-white group-hover:text-blue-200">
                    {other.title}
                  </p>
                </div>
                <ArrowRight
                  size={16}
                  className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-blue-300"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </motion.article>
  );
}
