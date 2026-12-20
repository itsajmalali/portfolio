import { Compass, GraduationCap, MapPin, Terminal } from "lucide-react";
import { profile } from "../data/profile";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="About"
            title="Engineering at the intersection of ML & software"
            description="Combining computer science fundamentals, practical full-stack experience, and honest applied machine learning."
          />
        </Reveal>

        {/* Bento grid */}
        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Portrait card */}
          <Reveal delay={0.05} className="lg:col-span-4">
            <div className="glass-panel glass-panel-hover group relative flex h-full flex-col overflow-hidden rounded-2xl p-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-slate-900">
                <picture>
                  <source srcSet={profile.portrait} type="image/jpeg" />
                  <img
                    src={profile.portraitFallback}
                    alt={`${profile.name} portrait`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </picture>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05060a]/85 via-transparent to-blue-500/10"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-[#05060a]/75 p-3 backdrop-blur-md">
                  <p className="font-display text-sm font-semibold text-white">
                    {profile.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin size={12} className="text-cyan-400" aria-hidden="true" />
                    {profile.location}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <GraduationCap
                    size={15}
                    className="text-blue-400"
                    aria-hidden="true"
                  />
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Degree
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-white">
                    B.E. CSE &apos;27
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <Terminal
                    size={15}
                    className="text-violet-400"
                    aria-hidden="true"
                  />
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Internship
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-white">
                    Cyber Square
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Narrative + Pillars */}
          <div className="flex flex-col gap-5 lg:col-span-8">
            <Reveal delay={0.1}>
              <div className="glass-panel glass-panel-hover rounded-2xl p-6 sm:p-8">
                <h3
                  id="about-heading"
                  className="font-display text-xl font-semibold leading-snug text-white sm:text-2xl"
                >
                  {profile.aboutLead}
                </h3>
                <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-slate-300/90 sm:text-base">
                  {profile.aboutParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Engineering Pillars */}
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.pillars.map((pillar, idx) => (
                <Reveal key={pillar.label} delay={0.12 + idx * 0.05}>
                  <div className="glass-panel glass-panel-hover h-full rounded-2xl p-5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-2 w-2 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400" />
                      <h4 className="font-display text-sm font-semibold text-white">
                        {pillar.label}
                      </h4>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                      {pillar.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* Interests tag bar */}
            <Reveal delay={0.22}>
              <div className="glass-panel rounded-2xl p-5 sm:px-6">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                  <Compass size={14} className="text-cyan-400" aria-hidden="true" />
                  <span className="font-mono">Primary Interests</span>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {profile.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/35 hover:bg-blue-500/10"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
