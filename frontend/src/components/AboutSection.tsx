import { Briefcase, Compass, GraduationCap, MapPin } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function AboutSection() {
  const { profile } = usePortfolio();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={profile.aboutEyebrow}
            title={profile.aboutSectionTitle}
            description={profile.aboutSectionDescription}
            headingId="about-heading"
          />
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Portrait card */}
          <Reveal delay={0.05} className="lg:col-span-4">
            <div className="editorial-card flex h-full flex-col rounded-2xl p-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#ECEAE3] bg-[#F2F0EA]">
                <picture>
                  <source srcSet={profile.portrait} type="image/jpeg" />
                  <img
                    src={profile.portraitFallback}
                    alt={`${profile.name} portrait`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </picture>
              </div>

              <div className="mt-4 px-1">
                <p className="font-display text-lg font-bold text-[#202C3B]">
                  {profile.name}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#526071]">
                  <MapPin size={13} className="text-[#294F78]" aria-hidden="true" />
                  <span>{profile.location}</span>
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#ECEAE3] pt-4">
                <div className="rounded-lg bg-[#E8EEF5]/70 p-3">
                  <GraduationCap size={15} className="text-[#294F78]" aria-hidden="true" />
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                    Degree
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#202C3B]">
                    {profile.degreeBadgeLabel}
                  </p>
                </div>
                <div className="rounded-lg bg-[#E9EFE9]/80 p-3">
                  <Briefcase size={15} className="text-[#3E6B48]" aria-hidden="true" />
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                    Experience
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#202C3B]">
                    {profile.internshipBadgeLabel}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Bio + Engineering Pillars */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            <Reveal delay={0.08}>
              <div className="editorial-card rounded-2xl p-6 sm:p-8">
                <p className="font-display text-xl leading-[1.45] text-[#202C3B] sm:text-[1.4rem]">
                  {profile.aboutLead}
                </p>
                <div className="mt-5 space-y-4 text-[15px] leading-[1.75] text-[#526071]">
                  {profile.aboutParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2">
              {profile.pillars.map((pillar, idx) => (
                <Reveal key={pillar.label} delay={0.1 + idx * 0.04}>
                  <div className="editorial-card editorial-card-hover h-full rounded-xl p-5">
                    <h3 className="font-display text-[15px] font-bold text-[#202C3B]">
                      {pillar.label}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#526071]">
                      {pillar.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            {profile.focusAreas.length > 0 && (
              <Reveal delay={0.18}>
                <div className="editorial-card rounded-xl p-5 sm:px-6">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#526071]">
                    <Compass size={14} className="text-[#294F78]" aria-hidden="true" />
                    <span>Research &amp; Career Interests</span>
                  </div>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {profile.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-md border border-[#E3E0D7] bg-[#F8F7F3] px-3 py-1.5 text-xs font-medium text-[#202C3B]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
