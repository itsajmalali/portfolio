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
import type { SkillCategory } from "../types/portfolio";
import { usePortfolio } from "../context/PortfolioContext";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const ICON_MAP: Record<
  SkillCategory["icon"],
  ComponentType<{ size?: number; className?: string }>
> = {
  code: Code2,
  brain: Brain,
  chart: BarChart3,
  server: Server,
  layout: Layout,
  database: Database,
  wrench: Wrench,
};

const ACCENT_MAP: Record<SkillCategory["accent"], { badge: string }> = {
  blue: { badge: "bg-[#E8EEF5] text-[#294F78] border-[#CFDCEB]" },
  violet: { badge: "bg-[#F2EAF2] text-[#64486A] border-[#E0D1E2]" },
  cyan: { badge: "bg-[#E9EFE9] text-[#355A3D] border-[#CEDCCF]" },
};

export default function SkillsSection() {
  const { profile } = usePortfolio();

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Skills"
            title="Technical toolkit"
            description="Languages, ML libraries, frameworks, and engineering tools used across projects and internship experience."
            headingId="skills-heading"
          />
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profile.skillCategories.map((category, idx) => {
            const Icon = ICON_MAP[category.icon] ?? Code2;
            const accent = ACCENT_MAP[category.accent] ?? ACCENT_MAP.blue;
            const isWideLast =
              profile.skillCategories.length > 3 &&
              profile.skillCategories.length % 3 === 1 &&
              idx === profile.skillCategories.length - 1;

            return (
              <Reveal
                key={category.id}
                delay={idx * 0.04}
                className={isWideLast ? "sm:col-span-2 lg:col-span-3" : ""}
              >
                <div
                  className={`editorial-card editorial-card-hover flex h-full flex-col rounded-2xl p-6 ${
                    isWideLast
                      ? "lg:flex-row lg:items-center lg:justify-between lg:gap-8"
                      : ""
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${accent.badge}`}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-[15px] font-bold text-[#202C3B]">
                        {category.title}
                      </h3>
                      {category.subtitle && (
                        <p className="mt-0.5 text-xs text-[#526071]">
                          {category.subtitle}
                        </p>
                      )}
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
                        className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-2.5 py-1 font-mono text-xs text-[#202C3B]"
                      >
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
