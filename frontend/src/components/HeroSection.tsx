import { motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { profile } from "../data/profile";
import NeuralCanvas from "./NeuralCanvas";

export default function HeroSection() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-screen items-center overflow-hidden pb-16 pt-28 sm:pt-32"
    >
      {/* Ambient gradient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[62rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.18),rgba(139,92,246,0.10)_45%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[-8rem] h-[24rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.10),transparent_68%)] blur-3xl"
      />

      {/* Subtle grid texture */}
      <div
        aria-hidden="true"
        className="grid-mask pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:48px_48px]"
      />

      {/* Neural network background canvas */}
      <div className="pointer-events-none absolute inset-0 opacity-75">
        <NeuralCanvas />
      </div>

      {/* Bottom fade into page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#05060a] to-transparent"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left copy */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-1.5 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-emerald-300">
              {profile.availabilityShort}
            </span>
            <span className="hidden text-slate-600 sm:inline">•</span>
            <span className="hidden items-center gap-1 text-xs text-slate-400 sm:inline-flex">
              <MapPin size={12} aria-hidden="true" />
              {profile.location}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.04]"
          >
            <span className="text-gradient">{profile.name}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 font-display text-xl font-medium text-blue-200/95 sm:text-2xl lg:text-[1.7rem]"
          >
            {profile.title}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-300/90 sm:text-lg"
          >
            {profile.heroSupporting}
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => scrollTo("projects")}
              className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_10px_30px_-10px_rgba(255,255,255,0.45)] transition hover:bg-blue-50 active:scale-[0.98]"
            >
              <span>View Projects</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>

            <a
              href={profile.resumePath}
              download="Ajmal-P-Resume.pdf"
              className="inline-flex items-center gap-2 rounded-full border border-blue-400/35 bg-blue-500/15 px-6 py-3 text-sm font-medium text-blue-100 backdrop-blur-md transition hover:border-blue-400/60 hover:bg-blue-500/25 active:scale-[0.98]"
            >
              <Download size={15} aria-hidden="true" />
              <span>Download Resume</span>
            </a>

            <button
              type="button"
              onClick={() => scrollTo("contact")}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-slate-200 backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.08] active:scale-[0.98]"
            >
              <span>Contact Me</span>
            </button>
          </motion.div>

          {/* Verified social links */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3 text-sm text-slate-400"
          >
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-slate-300 transition hover:border-blue-400/40 hover:text-white"
            >
              <Github size={15} aria-hidden="true" />
              <span>github.com/{profile.githubHandle}</span>
            </a>

            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-slate-300 transition hover:border-blue-400/40 hover:text-white"
              >
                <Linkedin size={15} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            )}

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
            >
              <Mail size={15} aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
          </motion.div>
        </div>

        {/* Right visual: sleek AI telemetry glass card */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="relative mx-auto max-w-md lg:ml-auto lg:mr-0">
            {/* Soft aura */}
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-[1.75rem] bg-gradient-to-br from-blue-500/25 via-violet-500/20 to-cyan-400/20 opacity-60 blur-xl"
            />

            <div className="glass-panel relative overflow-hidden rounded-[1.5rem] p-6 shadow-card">
              {/* Top chrome */}
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={15} className="text-cyan-400" aria-hidden="true" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300">
                    System Snapshot
                  </span>
                </div>
                <span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-2.5 py-0.5 font-mono text-[10px] text-blue-300">
                  B.E. CSE &apos;27
                </span>
              </div>

              {/* Stylized SVG neural flow */}
              <div className="relative my-5 rounded-xl border border-white/[0.06] bg-[#060913]/80 p-4">
                <svg
                  viewBox="0 0 320 132"
                  className="h-32 w-full"
                  role="img"
                  aria-label="Abstract neural forecasting visualization"
                >
                  <defs>
                    <linearGradient id="heroLineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
                      <stop offset="55%" stopColor="#8b5cf6" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="heroAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal guide lines */}
                  {[26, 62, 98].map((gy) => (
                    <line
                      key={gy}
                      x1="8"
                      y1={gy}
                      x2="312"
                      y2={gy}
                      stroke="rgba(148,163,184,0.1)"
                      strokeDasharray="3 5"
                    />
                  ))}

                  {/* Historical curve */}
                  <path
                    d="M12 96 C 46 88, 60 66, 92 70 C 122 74, 138 44, 174 52 C 198 57, 210 38, 224 42"
                    fill="none"
                    stroke="url(#heroLineGrad)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {/* Forecast dashed extension */}
                  <path
                    d="M224 42 C 248 48, 266 28, 308 24"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                  {/* Area under historical */}
                  <path
                    d="M12 96 C 46 88, 60 66, 92 70 C 122 74, 138 44, 174 52 C 198 57, 210 38, 224 42 L224 120 L12 120 Z"
                    fill="url(#heroAreaGrad)"
                  />

                  {/* Split divider */}
                  <line
                    x1="224"
                    y1="14"
                    x2="224"
                    y2="118"
                    stroke="rgba(34,211,238,0.4)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="18"
                    y="20"
                    fill="#94a3b8"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    HISTORICAL LAG SIGNALS
                  </text>
                  <text
                    x="230"
                    y="20"
                    fill="#67e8f9"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    FORECAST
                  </text>

                  {/* Highlight dots */}
                  <circle cx="92" cy="70" r="3.5" fill="#60a5fa" />
                  <circle cx="174" cy="52" r="3.5" fill="#a78bfa" />
                  <circle cx="224" cy="42" r="4.5" fill="#22d3ee" />
                  <circle
                    cx="224"
                    cy="42"
                    r="9"
                    fill="#22d3ee"
                    fillOpacity="0.18"
                  />
                  <circle cx="308" cy="24" r="3.5" fill="#67e8f9" />
                </svg>
              </div>

              {/* Verified StockSense AI highlight */}
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp
                      size={14}
                      className="text-violet-400"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-white">
                      StockSense AI
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    HistGradientBoosting
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-white/[0.06] bg-[#060913]/70 px-3 py-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      MAE
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold text-blue-300">
                      6.33
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/[0.06] bg-[#060913]/70 px-3 py-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      RMSE
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold text-cyan-300">
                      8.23
                    </p>
                  </div>
                </div>
              </div>

              {/* Focus stack footer */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {["Python", "Scikit-learn", "FastAPI", "React.js", "SQL"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
