import { Link } from "react-router-dom";
import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";
import { projects } from "../data/projects";

export default function Projects() {
  return (
    <PageTransition>
      <main className="bg-white">
        <section className="mx-auto max-w-6xl px-6 py-24">
          <PageNav />

          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
            Projects
          </h1>

          <p className="mt-4 max-w-2xl text-gray-600">
            Selected work focused on design clarity, interaction, and structure.
          </p>

          {/* Visual grid */}
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {projects.map((project) => (
              <Link
                key={project.slug}
                to={`/projects/${project.slug}`}
                className="group relative overflow-hidden rounded-2xl"
              >
                {/* Image */}
                <img
                  src={project.cover}
                  alt={project.title}
                  className="
                    h-80 w-full object-cover
                    transition-transform duration-500
                    group-hover:scale-105
                  "
                />

                {/* Overlay */}
                <div
                  className="
                    absolute inset-0 bg-black/40
                    opacity-0 group-hover:opacity-100
                    transition
                  "
                />

                {/* Text */}
                <div
                  className="
                    pointer-events-none absolute inset-0
                    flex flex-col justify-end p-6
                    opacity-0 group-hover:opacity-100
                    transition
                  "
                >
                  <h2 className="text-lg font-medium text-white">
                    {project.title}
                  </h2>
                  <p className="mt-1 text-sm text-white/80">
                    {project.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <Footer />
      </main>
    </PageTransition>
  );
}
