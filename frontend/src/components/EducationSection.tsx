import { BookOpen, GraduationCap } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function EducationSection() {
  const { profile } = usePortfolio();

  return (
    <section
      id="education"
      aria-labelledby="education-section-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Education"
            title="Academic foundation"
            description="Formal computer science education and core coursework."
            headingId="education-section-heading"
          />
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {profile.education.map((edu, idx) => (
            <Reveal
              key={`${edu.degree}-${idx}`}
              delay={idx * 0.05}
              className={profile.education.length === 1 ? "md:col-span-2" : ""}
            >
              <article className="editorial-card editorial-card-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {edu.institutionLogoUrl ? (
                        <img
                          src={edu.institutionLogoUrl}
                          alt={`${edu.institutionName || edu.degree} logo`}
                          className="h-12 w-12 shrink-0 rounded-lg border border-[#E3E0D7] bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#CFDCEB] bg-[#E8EEF5] text-[#294F78]">
                          <GraduationCap size={22} aria-hidden="true" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#202C3B] sm:text-2xl">
                          {edu.degree}
                        </h3>
                        {(edu.institutionName || edu.field) && (
                          <p className="mt-1 text-sm font-medium text-[#294F78]">
                            {[edu.institutionName, edu.field].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#E9EFE9] px-3 py-1 font-mono text-[11px] font-medium text-[#355A3D]">
                        {edu.status === "Pursuing"
                          ? edu.expectedGraduationDate
                            ? `Expected ${edu.expectedGraduationDate}`
                            : edu.graduation
                          : edu.status === "Completed"
                            ? edu.actualCompletionDate
                              ? `Completed ${edu.actualCompletionDate}`
                              : edu.graduation
                            : edu.status}
                      </span>
                      {edu.gradeOrCgpa && (
                        <span className="rounded-md bg-[#E8EEF5] px-3 py-1 font-mono text-[11px] font-medium text-[#294F78]">
                          {edu.gradeOrCgpa}
                        </span>
                      )}
                    </div>
                  </div>

                  {edu.description && (
                    <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-[#526071]">
                      {edu.description}
                    </p>
                  )}

                  {edu.relevantCoursework.length > 0 && (
                    <div className="mt-5">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#526071]">
                        <BookOpen size={12} aria-hidden="true" />
                        Relevant Coursework
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {edu.relevantCoursework.map((course) => (
                          <span
                            key={course}
                            className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 text-xs text-[#202C3B]"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#ECEAE3] pt-4 font-mono text-xs text-[#526071]">
                  <span>Status: {edu.status}</span>
                  {(edu.institutionLocation || edu.studyMode) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {[edu.institutionLocation, edu.studyMode].filter(Boolean).join(" · ")}
                      </span>
                    </>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
