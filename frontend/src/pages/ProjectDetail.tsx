import { useParams } from "react-router-dom";
import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";
import { projects } from "../data/projects";

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <main className="bg-white px-6 py-24">
        <p className="text-gray-600">Project not found.</p>
      </main>
    );
  }

  return (
    <PageTransition>

      {/* Hero image */}
<div className="relative h-[60vh] w-full">
  <img
    src={project.cover}
    alt={project.title}
    className="h-full w-full object-cover"
  />
  <div className="absolute inset-0 bg-black/40" />

  <div className="absolute bottom-0 p-6 sm:p-12">
    <h1 className="text-3xl font-semibold text-white">
      {project.title}
    </h1>
    <p className="mt-2 text-white/80">
      {project.tagline}
    </p>
  </div>
</div>

      <main className="bg-white">
        <section className="mx-auto max-w-3xl px-6 py-24">
          <PageNav />

          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            {project.title}
          </h1>

          <p className="mt-2 text-gray-600">
            {project.tagline}
          </p>

          {/* Meta */}
          <div className="mt-6 flex flex-wrap gap-6 text-sm text-gray-500">
            <span>{project.year}</span>
            <span>{project.role}</span>
          </div>

          {/* Sections */}
          <div className="mt-12 space-y-10 text-gray-600 leading-relaxed">
            <section>
              <h2 className="font-medium text-gray-900">The problem</h2>
              <p className="mt-2">{project.problem}</p>
            </section>

            <section>
              <h2 className="font-medium text-gray-900">The approach</h2>
              <p className="mt-2">{project.approach}</p>
            </section>

            <section>
              <h2 className="font-medium text-gray-900">The outcome</h2>
              <p className="mt-2">{project.outcome}</p>
            </section>

            <section>
              <h2 className="font-medium text-gray-900">What I learned</h2>
              <ul className="mt-3 list-disc pl-5">
                {project.learnings.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        </section>

        <Footer />
      </main>
    </PageTransition>
  );
}
