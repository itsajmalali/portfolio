import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";
import { resumeData } from "../data/resume";

export default function Resume() {
  const {
    name,
    title,
    summary,
    skills,
    education,
    experience,
    strengths,
    availability,
    pdfLink,
  } = resumeData;

  return (
    <PageTransition>
      <main className="bg-white">
        <section className="mx-auto max-w-5xl px-6 py-24">
          <PageNav />

          {/* Header */}
          <div className="mt-8">
            <h1 className="text-4xl font-semibold tracking-tight text-gray-900">
              {name}
            </h1>
            <p className="mt-2 text-gray-600">{title}</p>
            <p className="mt-5 max-w-3xl text-gray-600 leading-relaxed">
              {summary}
            </p>
          </div>

          {/* Skills */}
          {/* (unchanged – keep your current skills section) */}

          {/* Education */}
          <section className="mt-20">
            <h2 className="text-lg font-medium text-gray-900">
              Education
            </h2>

            <div className="mt-8 space-y-8 border-l border-gray-200 pl-6">
              {education.map((edu) => (
                <div key={edu.degree} className="relative">
                  <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-black" />

                  <h3 className="font-medium text-gray-900">
                    {edu.degree}
                  </h3>

                  <p className="text-sm text-gray-600">
                    {edu.institution} • {edu.period}
                  </p>

                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                    {edu.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="mt-20">
            <h2 className="text-lg font-medium text-gray-900">
              Experience
            </h2>

            <div className="mt-8 space-y-8 border-l border-gray-200 pl-6">
              {experience.map((exp) => (
                <div key={exp.role} className="relative">
                  <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-gray-300" />

                  <h3 className="font-medium text-gray-900">
                    {exp.role}
                  </h3>

                  <p className="text-sm text-gray-600">
                    {exp.company} • {exp.period}
                  </p>

                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Strengths */}
          <section className="mt-20">
            <h2 className="text-lg font-medium text-gray-900">
              What I bring
            </h2>

            <ul className="mt-6 space-y-3 text-sm text-gray-600">
              {strengths.map((point) => (
                <li key={point}>• {point}</li>
              ))}
            </ul>
          </section>

          {/* Availability */}
          <section className="mt-20 border-t pt-10">
            <p className="text-sm text-gray-600">
              {availability}
            </p>

            <a
              href={pdfLink}
              className="mt-4 inline-block rounded-md border border-gray-300 px-5 py-2 text-sm text-gray-900 hover:border-black transition"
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
