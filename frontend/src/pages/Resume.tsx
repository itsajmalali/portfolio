import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";

export default function Resume() {
  return (
    <PageTransition>
    <main className="bg-white">
      <section className="mx-auto max-w-5xl px-6 py-24">
        <PageNav />

        {/* Header */}
        <div className="mt-8">
          <h1 className="text-4xl font-semibold tracking-tight text-gray-900">
            Ajmal
          </h1>
          <p className="mt-2 text-gray-600">
            Computer Science Engineer • Frontend Developer
          </p>

          <p className="mt-4 max-w-2xl text-gray-600">
            I build clean, modern interfaces with React and TypeScript,
            focusing on clarity, usability, and maintainability.
          </p>
        </div>

        {/* Skills */}
        <section className="mt-16">
          <h2 className="text-lg font-medium text-gray-900">
            Skills
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              "React",
              "TypeScript",
              "JavaScript",
              "Tailwind CSS",
              "HTML",
              "CSS",
              "Git",
              "UI Design",
            ].map((skill) => (
              <span
                key={skill}
                className="
                  rounded-full border border-gray-200 px-4 py-1
                  text-sm text-gray-700
                  hover:border-black transition
                "
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Experience / Education */}
        <section className="mt-16">
          <h2 className="text-lg font-medium text-gray-900">
            Journey
          </h2>

          <div className="mt-8 space-y-6 border-l border-gray-200 pl-6">
            <div className="relative">
              <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-black" />
              <h3 className="font-medium text-gray-900">
                B.E Computer Science Engineering
              </h3>
              <p className="text-sm text-gray-600">
                2023 – Present
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Studying core CS concepts with a strong interest in
                frontend development and software design.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-gray-300" />
              <h3 className="font-medium text-gray-900">
                Frontend Projects & Freelance Work
              </h3>
              <p className="text-sm text-gray-600">
                Ongoing
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Built responsive websites, dashboards, and portfolio
                interfaces using React and Tailwind CSS.
              </p>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="mt-16">
          <h2 className="text-lg font-medium text-gray-900">
            Highlights
          </h2>

          <ul className="mt-4 space-y-3 text-sm text-gray-600">
            <li>• Built multiple React-based interfaces from scratch</li>
            <li>• Strong focus on clean UI and UX</li>
            <li>• Comfortable with component-driven development</li>
            <li>• Constantly learning and improving</li>
          </ul>
        </section>

        {/* CTA */}
        <section className="mt-20 border-t pt-10">
          <p className="text-sm text-gray-600">
            Want the traditional version?
          </p>

          <a
            href="/resume.pdf"
            className="mt-3 inline-block rounded-md border border-gray-300 px-5 py-2 text-sm text-gray-900 hover:border-black transition"
          >
            Download PDF Resume
          </a>
        </section>
      </section>

      <Footer />
    </main>
    </PageTransition>
  );
}
