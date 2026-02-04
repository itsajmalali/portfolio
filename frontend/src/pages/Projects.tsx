import PageNav from "../components/PageNav";
import Footer from "../components/Footer";

const projects = [
  {
    title: "Portfolio Website",
    description:
      "A personal portfolio built with React and Tailwind CSS, focused on clean design and smooth user experience.",
    tech: "React • TypeScript • Tailwind",
  },
  {
    title: "Admission Enquiry System",
    description:
      "A responsive web interface for handling admission enquiries and form submissions.",
    tech: "React • Firebase",
  },
  {
    title: "Dashboard UI",
    description:
      "A modern dashboard layout with reusable components and clean data presentation.",
    tech: "React • API Integration",
  },
];

export default function Projects() {
  return (
    <main className="bg-white">
      <section className="mx-auto max-w-7xl px-6 py-24">
        <PageNav />
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          Projects
        </h1>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <div
              key={index}
              className="rounded-lg border border-gray-200 p-6 hover:border-black transition"
            >
              <h2 className="text-lg font-medium text-gray-900">
                {project.title}
              </h2>

              <p className="mt-3 text-sm text-gray-600">
                {project.description}
              </p>

              <p className="mt-4 text-xs text-gray-500">
                {project.tech}
              </p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
