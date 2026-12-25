import { Download } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";

export default function Resume() {
  const { profile } = usePortfolio();

  return (
    <section className="mx-auto max-w-4xl px-5 pb-24 pt-32 sm:px-8">
      <div className="editorial-card rounded-2xl p-8 sm:p-10">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#294F78]">
          Resume
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#202C3B] sm:text-4xl">
          {profile.name}
        </h1>
        <p className="mt-2 text-base font-medium text-[#294F78]">{profile.title}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#526071]">
          {profile.aboutLead}
        </p>

        <div className="mt-8">
          <a
            href={profile.resumePath}
            download="Ajmal-Panthalan-Resume.pdf"
            className="inline-flex items-center gap-2 rounded-lg bg-[#294F78] px-6 py-2.5 text-sm font-medium text-white shadow-subtle transition hover:bg-[#1F3E60]"
          >
            <Download size={16} aria-hidden="true" />
            <span>Download PDF Resume</span>
          </a>
        </div>

        <div className="mt-10 grid gap-6 border-t border-[#ECEAE3] pt-8 sm:grid-cols-2">
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#526071]">
              Experience
            </h2>
            {profile.experience.map((exp) => (
              <div key={exp.id} className="mt-3">
                <p className="font-semibold text-[#202C3B]">{exp.role}</p>
                <p className="text-sm text-[#294F78]">{exp.company}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#526071]">
                  {exp.summary}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#526071]">
              Education
            </h2>
            {profile.education.map((edu, i) => (
              <div key={`${edu.degree}-${i}`} className="mt-3">
                <p className="font-semibold text-[#202C3B]">{edu.degree}</p>
                <p className="text-sm text-[#355A3D]">{edu.graduation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
