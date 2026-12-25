import { Briefcase, Calendar, CheckCircle2, MapPin } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function ExperienceSection() {
  const { profile } = usePortfolio();

  return (
    <section
      id="experience"
      aria-labelledby="experience-section-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Experience"
            title="Professional experience"
            description="Chronological record of engineering internships and practical software development work."
            headingId="experience-section-heading"
          />
        </Reveal>

        {profile.experience.length === 0 ? (
          <p className="mt-10 text-sm text-[#526071]">No published experience entries yet.</p>
        ) : (
          <div className="mt-12 space-y-6">
            {profile.experience.map((exp, idx) => (
              <Reveal key={exp.id} delay={idx * 0.05}>
                <div className="relative pl-8 sm:pl-11">
                  {/* Vertical timeline rail */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-[10px] top-3 w-px bg-[#D8D4C9] ${
                      idx === profile.experience.length - 1 ? "bottom-6" : "-bottom-6"
                    }`}
                  />
                  {/* Node */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-0 top-2.5 flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 bg-[#F8F7F3] ${
                      exp.isCurrent ? "border-[#3E6B48]" : "border-[#294F78]"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        exp.isCurrent ? "bg-[#3E6B48]" : "bg-[#294F78]"
                      }`}
                    />
                  </div>

                  <article className="editorial-card editorial-card-hover rounded-2xl p-6 sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-4">
                        {exp.companyLogoUrl && (
                          <img
                            src={exp.companyLogoUrl}
                            alt={`${exp.company} logo`}
                            className="h-12 w-12 shrink-0 rounded-lg border border-[#E3E0D7] bg-white object-contain p-1"
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#E8EEF5] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#294F78]">
                              <Briefcase size={11} aria-hidden="true" />
                              {exp.type}
                            </span>
                            {exp.isCurrent && (
                              <span className="rounded-md bg-[#E9EFE9] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#355A3D]">
                                Current
                              </span>
                            )}
                          </div>

                          <h3 className="mt-2.5 font-display text-xl font-bold text-[#202C3B] sm:text-2xl">
                            {exp.role}
                          </h3>
                          <p className="mt-1 text-base font-medium text-[#294F78]">
                            {exp.company}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#526071] sm:flex-col sm:items-end">
                        {exp.period && (
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Calendar size={12} aria-hidden="true" />
                            {exp.period}
                          </span>
                        )}
                        {exp.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={12} aria-hidden="true" />
                            {exp.location}
                          </span>
                        )}
                      </div>
                    </div>

                    {exp.summary && (
                      <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#526071]">
                        {exp.summary}
                      </p>
                    )}

                    {exp.responsibilities.length > 0 && (
                      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                        {exp.responsibilities.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#202C3B]"
                          >
                            <CheckCircle2
                              size={15}
                              className="mt-0.5 shrink-0 text-[#294F78]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {exp.technologies.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2 border-t border-[#ECEAE3] pt-5">
                        {exp.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 font-mono text-xs text-[#526071]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
