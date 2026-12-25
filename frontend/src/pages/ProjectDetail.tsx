import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  Github,
} from "lucide-react";
import { mapApiProject, usePortfolio, type LiveProject } from "../context/PortfolioContext";
import ArchitectureDiagram from "../components/ArchitectureDiagram";
import MetricsChart from "../components/MetricsChart";

export default function ProjectDetail() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get("preview") === "1";

  const { projects, trackEvent } = usePortfolio();
  const [previewProject, setPreviewProject] = useState<LiveProject | null>(null);
  const [previewError, setPreviewError] = useState(false);

  const listMatch = projects.find((p) => p.slug === slug);
  const project = isPreview ? previewProject ?? listMatch : listMatch;

  useEffect(() => {
    if (!slug) return;
    if (isPreview) {
      fetch(`/api/public/projects/${encodeURIComponent(slug)}?preview=1`, {
        credentials: "include",
      })
        .then((res) => {
          if (!res.ok) throw new Error("Preview unavailable");
          return res.json();
        })
        .then((data) => {
          setPreviewProject(mapApiProject(data));
          setPreviewError(false);
        })
        .catch(() => setPreviewError(true));
      return;
    }
    trackEvent("project_view", `/projects/${slug}`, slug);
  }, [slug, isPreview, trackEvent]);

  if (!project || (isPreview && previewError && !listMatch)) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-5 pt-28 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#526071]">
          404
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#202C3B]">
          Project not found
        </h1>
        <p className="mt-3 text-sm text-[#526071]">
          {isPreview
            ? "Sign in to the Admin CMS to preview unpublished drafts."
            : "The requested case study does not exist or is not published."}
        </p>
        <Link
          to="/#projects"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#294F78] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F3E60]"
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative pb-24 pt-28 sm:pt-32"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {isPreview && (
          <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-[#E6D5B8] bg-[#FBF6EC] px-4 py-3 text-xs font-medium text-[#6E4915]">
            <Eye size={15} aria-hidden="true" />
            <span>Admin preview mode — draft projects remain hidden from public visitors.</span>
          </div>
        )}

        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 text-sm text-[#526071] transition hover:text-[#294F78]"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Projects</span>
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#E8EEF5] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#294F78]">
              {project.category}
            </span>
            <span className="rounded-md border border-[#E3E0D7] bg-white px-2.5 py-1 font-mono text-[10px] font-medium text-[#526071]">
              {project.status}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-[#202C3B] sm:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-[1.7] text-[#526071] sm:text-lg">
            {project.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#294F78] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F3E60]"
              >
                <Github size={16} aria-hidden="true" />
                <span>View on GitHub</span>
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4D0C5] bg-white px-5 py-2.5 text-sm font-medium text-[#202C3B] transition hover:border-[#294F78]/45"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
            {project.role && (
              <span className="rounded-md border border-[#E3E0D7] bg-white px-3.5 py-2 text-xs text-[#526071]">
                Role: {project.role}
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[#E3E0D7] bg-white px-2.5 py-1 font-mono text-xs text-[#202C3B]"
              >
                {tech}
              </span>
            ))}
          </div>
        </header>

        {project.thumbnailUrl && (
          <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E3E0D7] bg-white">
            <img
              src={project.thumbnailUrl}
              alt={`${project.title} cover`}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {project.datasetNote && (
          <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#E6D5B8] bg-[#FBF6EC] p-5">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0 text-[#8A5A19]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-[#6E4915]">
                {project.datasetNote.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#6E4915]/90">
                {project.datasetNote.body}
              </p>
            </div>
          </div>
        )}

        {project.metrics.length > 0 && (
          <section aria-label="Evaluation metrics" className="mt-10">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {project.metrics.map((m) => (
                <div key={m.label} className="editorial-card rounded-xl p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#526071]">
                    {m.label}
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold text-[#202C3B]">
                    {m.value}
                  </p>
                  {m.context && (
                    <p className="mt-1 text-[11px] text-[#526071]">{m.context}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {project.architectureDiagramUrl && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-bold text-[#202C3B]">
              Architecture Diagram
            </h2>
            <div className="overflow-hidden rounded-2xl border border-[#E3E0D7] bg-white p-3">
              <img
                src={project.architectureDiagramUrl}
                alt={`${project.title} architecture diagram`}
                className="w-full rounded-xl object-contain"
              />
            </div>
          </section>
        )}

        {project.architecture && project.architecture.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-bold text-[#202C3B]">
              Deployment &amp; Pipeline Architecture
            </h2>
            <ArchitectureDiagram
              nodes={project.architecture}
              title={`${project.title} — Interactive Pipeline`}
            />
          </section>
        )}

        {project.chartData && project.chartData.length > 0 && (
          <section className="mt-6">
            <MetricsChart data={project.chartData} />
          </section>
        )}

        {/* Screenshots gallery */}
        {project.images && project.images.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-bold text-[#202C3B]">
              Screenshots
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {project.images.map((img, i) => (
                <figure
                  key={`${img.imageUrl}-${i}`}
                  className="editorial-card overflow-hidden rounded-xl p-2"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.altText || img.caption || `${project.title} screenshot ${i + 1}`}
                    loading="lazy"
                    className="aspect-[16/10] w-full rounded-lg object-cover"
                  />
                  {img.caption && (
                    <figcaption className="px-2 pb-1 pt-2 text-xs text-[#526071]">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Case study narrative */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            { title: "The Problem", body: project.caseStudy.problem },
            { title: "Dataset & Preparation", body: project.caseStudy.dataset },
            { title: "Feature Engineering & Approach", body: project.caseStudy.approach },
            { title: "Model Selection", body: project.caseStudy.modelSelection },
            { title: "Challenges", body: project.caseStudy.challenges },
            { title: "Evaluation Results", body: project.caseStudy.results },
            { title: "Deployment Architecture", body: project.caseStudy.deployment },
          ]
            .filter((block) => Boolean(block.body))
            .map((block) => (
              <section key={block.title} className="editorial-card rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#202C3B]">
                  {block.title}
                </h2>
                <p className="mt-3 text-sm leading-[1.72] text-[#526071]">
                  {block.body}
                </p>
              </section>
            ))}
        </div>

        {project.features.length > 0 && (
          <section className="editorial-card mt-6 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-[#202C3B]">
              Key Capabilities
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {project.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-[#202C3B]">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#3E6B48]"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.caseStudy.limitationsAndNext.length > 0 && (
          <section className="editorial-card mt-6 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-[#202C3B]">
              Limitations &amp; Future Improvements
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#526071]">
              {project.caseStudy.limitationsAndNext.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#294F78]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {otherProjects.length > 0 && (
          <section className="mt-14 border-t border-[#E3E0D7] pt-10">
            <h2 className="font-display text-lg font-bold text-[#202C3B]">
              More Projects
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {otherProjects.map((other) => (
                <Link
                  key={other.slug}
                  to={`/projects/${other.slug}`}
                  className="editorial-card editorial-card-hover group flex items-center justify-between rounded-xl p-5"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#526071]">
                      {other.category}
                    </p>
                    <p className="mt-1 font-display text-base font-bold text-[#202C3B] group-hover:text-[#294F78]">
                      {other.title}
                    </p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="shrink-0 text-[#6B7785] transition group-hover:translate-x-0.5 group-hover:text-[#294F78]"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </motion.article>
  );
}
