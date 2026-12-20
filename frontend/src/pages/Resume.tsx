import { Download } from "lucide-react";
import { profile } from "../data/profile";

export default function Resume() {
  return (
    <section className="mx-auto max-w-4xl px-5 pb-24 pt-32 sm:px-8">
      <div className="glass-panel rounded-3xl p-8 sm:p-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blue-300">
          Resume
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
          {profile.name}
        </h1>
        <p className="mt-2 text-base text-blue-200">{profile.title}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
          {profile.aboutLead}
        </p>

        <div className="mt-8">
          <a
            href={profile.resumePath}
            download="Ajmal-P-Resume.pdf"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-medium text-white shadow-glow transition hover:brightness-110"
          >
            <Download size={16} aria-hidden="true" />
            <span>Download PDF Resume</span>
          </a>
        </div>

        <div className="mt-10 grid gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-2">
          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">
              Experience
            </h2>
            {profile.experience.map((exp) => (
              <div key={exp.id} className="mt-3">
                <p className="font-medium text-white">{exp.role}</p>
                <p className="text-sm text-blue-300">{exp.company}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {exp.summary}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">
              Education
            </h2>
            {profile.education.map((edu) => (
              <div key={edu.degree} className="mt-3">
                <p className="font-medium text-white">{edu.degree}</p>
                <p className="text-sm text-emerald-300">{edu.graduation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
