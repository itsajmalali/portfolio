import { Briefcase, CheckCircle2 } from "lucide-react";
import { profile } from "../data/profile";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Experience"
            title="Hands-on engineering experience"
            description="Practical exposure to full-stack web development, API integration, and quality assurance in a collaborative environment."
          />
        </Reveal>

        <div className="mt-12 space-y-6">
          {profile.experience.map((exp, idx) => (
            <Reveal key={exp.id} delay={0.08 + idx * 0.06}>
              <div className="relative pl-8 sm:pl-12">
                {/* Timeline rail */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-[11px] top-2 w-px bg-gradient-to-b from-blue-500/70 via-violet-500/40 to-transparent"
                />
                {/* Timeline node */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-blue-400/50 bg-[#070b14] shadow-[0_0_16px_rgba(59,130,246,0.45)]"
                >
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                </div>

                <article className="glass-panel glass-panel-hover rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blue-300">
                          <Briefcase size={11} aria-hidden="true" />
                          {exp.type}
                        </span>
                        {exp.period && (
                          <span className="font-mono text-xs text-slate-400">
                            {exp.period}
                          </span>
                        )}
                      </div>

                      <h3
                        id="experience-heading"
                        className="mt-3 font-display text-2xl font-semibold text-white"
                      >
                        {exp.role}
                      </h3>
                      <p className="mt-1 text-base font-medium text-blue-200">
                        {exp.company}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-slate-300">
                    {exp.summary}
                  </p>

                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {exp.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300/95"
                      >
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.07] pt-5">
                    {exp.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-xs text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
