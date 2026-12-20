import {
  BarChart3,
  Brain,
  Code2,
  Database,
  Layout,
  Server,
  Wrench,
} from "lucide-react";
import type { ComponentType } from "react";
import { profile, type SkillCategory } from "../data/profile";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const ICON_MAP: Record<SkillCategory["icon"], ComponentType<{ size?: number; className?: string }>> = {
  code: Code2,
  brain: Brain,
  chart: BarChart3,
  server: Server,
  layout: Layout,
  database: Database,
  wrench: Wrench,
};

const ACCENT_MAP: Record<
  SkillCategory["accent"],
  { badge: string; dot: string; tagHover: string }
> = {
  blue: {
    badge: "border-blue-500/25 bg-blue-500/10 text-blue-300",
    dot: "bg-blue-400",
    tagHover: "hover:border-blue-400/35 hover:text-blue-100",
  },
  violet: {
    badge: "border-violet-500/25 bg-violet-500/10 text-violet-300",
    dot: "bg-violet-400",
    tagHover: "hover:border-violet-400/35 hover:text-violet-100",
  },
  cyan: {
    badge: "border-cyan-500/25 bg-cyan-500/10 text-cyan-300",
    dot: "bg-cyan-400",
    tagHover: "hover:border-cyan-400/35 hover:text-cyan-100",
  },
};

export default function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Skills"
            title="Technical toolkit"
            description="Verified languages, ML libraries, frameworks, and tools used across real projects and internship work — organized without arbitrary percentage bars."
          />
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profile.skillCategories.map((category, idx) => {
            const Icon = ICON_MAP[category.icon];
            const accent = ACCENT_MAP[category.accent];
            const isWideLast = idx === profile.skillCategories.length - 1;

            return (
              <Reveal
                key={category.id}
                delay={idx * 0.045}
                className={isWideLast ? "sm:col-span-2 lg:col-span-3" : ""}
              >
                <div
                  className={`glass-panel glass-panel-hover flex h-full flex-col rounded-2xl p-6 ${
                    isWideLast
                      ? "lg:flex-row lg:items-center lg:justify-between lg:gap-8"
                      : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accent.badge}`}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        {category.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {category.subtitle}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`flex flex-wrap gap-2 ${
                      isWideLast ? "mt-5 lg:mt-0 lg:justify-end" : "mt-5"
                    }`}
                  >
                    {category.skills.map((skill) => (
                      <span
                        key={skill}
                        className={`inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-200 transition ${accent.tagHover}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1 w-1 rounded-full ${accent.dot}`}
                        />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
