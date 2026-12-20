import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
import { profile } from "../data/profile";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[28rem] w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.14),rgba(139,92,246,0.08)_50%,transparent_75%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Contact"
            title="Let’s build something intelligent together"
            description="Open to AI/ML engineering internships, software development internships, and meaningful technical collaborations."
            align="center"
          />
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-12">
          {/* Primary availability & CTA panel */}
          <Reveal delay={0.06} className="md:col-span-7">
            <div className="glass-panel flex h-full flex-col justify-between rounded-3xl border border-blue-400/20 p-6 sm:p-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {profile.availability}
                </div>

                <h3
                  id="contact-heading"
                  className="mt-5 font-display text-2xl font-semibold text-white sm:text-3xl"
                >
                  Reach out directly
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  Whether you are hiring for an AI/ML or software engineering
                  internship, reviewing my work on StockSense AI, or want to
                  collaborate on a project, email or GitHub is the fastest way
                  to connect.
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                  <MapPin size={14} className="text-cyan-400" aria-hidden="true" />
                  <span>Based in {profile.location} • Open to remote &amp; relocation</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-blue-50 active:scale-[0.98]"
                >
                  <Mail size={15} aria-hidden="true" />
                  <span>Send an Email</span>
                </a>

                <a
                  href={profile.resumePath}
                  download="Ajmal-P-Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-full border border-blue-400/35 bg-blue-500/15 px-6 py-3 text-sm font-medium text-blue-100 transition hover:border-blue-400/60 hover:bg-blue-500/25 active:scale-[0.98]"
                >
                  <Download size={15} aria-hidden="true" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Direct channels stack */}
          <Reveal delay={0.12} className="md:col-span-5">
            <div className="flex h-full flex-col gap-4">
              {/* Email card with copy */}
              <div className="glass-panel glass-panel-hover rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
                      <Mail size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                        Email
                      </p>
                      <a
                        href={`mailto:${profile.email}`}
                        className="block truncate text-sm font-medium text-white hover:text-cyan-300"
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
                  >
                    {copied ? (
                      <Check size={15} className="text-emerald-400" />
                    ) : (
                      <Copy size={15} />
                    )}
                  </button>
                </div>
                {copied && (
                  <p className="mt-2 font-mono text-[11px] text-emerald-300">
                    Copied to clipboard
                  </p>
                )}
              </div>

              {/* GitHub card */}
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel glass-panel-hover group flex items-center justify-between rounded-2xl p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/10 text-blue-300">
                    <Github size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                      GitHub
                    </p>
                    <p className="text-sm font-medium text-white group-hover:text-blue-200">
                      github.com/{profile.githubHandle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={17}
                  className="text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-300"
                  aria-hidden="true"
                />
              </a>

              {/* LinkedIn card only when verified URL is configured */}
              {profile.linkedin && (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel glass-panel-hover group flex items-center justify-between rounded-2xl p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                      <Linkedin size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                        LinkedIn
                      </p>
                      <p className="text-sm font-medium text-white group-hover:text-violet-200">
                        Connect on LinkedIn
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300"
                    aria-hidden="true"
                  />
                </a>
              )}

              {/* Resume download mini card */}
              <a
                href={profile.resumePath}
                download="Ajmal-P-Resume.pdf"
                className="glass-panel glass-panel-hover group flex items-center justify-between rounded-2xl p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                    <Download size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                      Resume
                    </p>
                    <p className="text-sm font-medium text-white group-hover:text-violet-200">
                      Ajmal-P-Resume.pdf
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={17}
                  className="text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
