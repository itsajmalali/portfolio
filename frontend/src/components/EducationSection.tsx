import { Award, CheckCircle2, GraduationCap } from "lucide-react";
import { profile } from "../data/profile";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function EducationSection() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="relative py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Education"
            title="Academic foundation & coursework"
            description="Formal computer science training paired with focused technical coursework."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Degree card */}
          {profile.education.map((edu) => (
            <Reveal key={edu.degree} delay={0.06} className="lg:col-span-7">
              <div className="glass-panel glass-panel-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/10 text-blue-300">
                      <GraduationCap size={22} aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
                      {edu.graduation}
                    </span>
                  </div>

                  <h3
                    id="education-heading"
                    className="mt-5 font-display text-2xl font-semibold text-white"
                  >
                    {edu.degree}
                  </h3>

                  <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                    {edu.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-5 font-mono text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Status: {edu.status}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span>Location: {profile.location}</span>
                </div>
              </div>
            </Reveal>
          ))}

          {/* Coursework / NPTEL card */}
          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="glass-panel glass-panel-hover flex h-full flex-col rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                  <Award size={20} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Completed Coursework
                  </h3>
                  <p className="text-xs text-slate-400">Verified online study</p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {profile.coursework.map((course) => (
                  <div
                    key={course.title}
                    className="rounded-xl border border-white/[0.08] bg-[#060913]/80 p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-300">
                        {course.provider}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300">
                        <CheckCircle2 size={12} aria-hidden="true" />
                        {course.status}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-lg font-semibold text-white">
                      {course.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                      {course.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
