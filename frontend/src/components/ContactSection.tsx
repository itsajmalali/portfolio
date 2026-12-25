import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function ContactSection() {
  const { profile } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitState(null);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: senderName.trim(),
          sender_email: senderEmail.trim(),
          subject: subject.trim() || "Portfolio Inquiry",
          message: message.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        detail?: string;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(
          data.detail || "Unable to send message. Please email me directly instead."
        );
      }
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
      setSubmitState({
        type: "success",
        text: data.message || "Thank you! Your message has been received.",
      });
    } catch (err) {
      setSubmitState({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not send message right now.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-section-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Contact"
            title="Start a conversation"
            description="Open to international AI/ML engineering internships, software development roles, and thoughtful technical collaborations."
            align="center"
            headingId="contact-section-heading"
          />
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-12">
          {/* Direct Channels */}
          <Reveal delay={0.05} className="lg:col-span-5">
            <div className="flex h-full flex-col gap-4">
              <div className="editorial-card rounded-2xl p-6">
                {profile.showAvailability && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#CBD8CB] bg-[#E9EFE9] px-3 py-1 font-mono text-[10px] font-medium text-[#2E4D36]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3E6B48]" />
                    {profile.availability}
                  </span>
                )}
                <h3 className="mt-4 font-display text-xl font-bold text-[#202C3B]">
                  Direct channels
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526071]">
                  Whether you are hiring for an AI/ML internship or reviewing my
                  work on StockSense AI, reach out via the form, email, or GitHub.
                </p>
                <p className="mt-4 flex items-center gap-2 text-xs text-[#526071]">
                  <MapPin size={14} className="text-[#294F78]" aria-hidden="true" />
                  <span>{profile.location} · Open to remote &amp; relocation</span>
                </p>
              </div>

              {/* Email + copy */}
              <div className="editorial-card flex items-center justify-between gap-3 rounded-xl p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8EEF5] text-[#294F78]">
                    <Mail size={17} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                      Email
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="block truncate text-sm font-medium text-[#202C3B] hover:text-[#294F78]"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E3E0D7] bg-[#F8F7F3] text-[#526071] transition hover:border-[#294F78]/40 hover:text-[#294F78]"
                >
                  {copied ? (
                    <Check size={15} className="text-[#3E6B48]" />
                  ) : (
                    <Copy size={15} />
                  )}
                </button>
              </div>

              {/* GitHub */}
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-card editorial-card-hover group flex items-center justify-between rounded-xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F2F0EA] text-[#202C3B]">
                    <Github size={17} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                      GitHub
                    </p>
                    <p className="text-sm font-medium text-[#202C3B] group-hover:text-[#294F78]">
                      github.com/{profile.githubHandle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[#6B7785] transition group-hover:text-[#294F78]"
                  aria-hidden="true"
                />
              </a>

              {profile.linkedin && (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-card editorial-card-hover group flex items-center justify-between rounded-xl p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8EEF5] text-[#294F78]">
                      <Linkedin size={17} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                        LinkedIn
                      </p>
                      <p className="text-sm font-medium text-[#202C3B] group-hover:text-[#294F78]">
                        Connect on LinkedIn
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-[#6B7785] transition group-hover:text-[#294F78]"
                    aria-hidden="true"
                  />
                </a>
              )}

              {/* Resume Download */}
              <a
                href={profile.resumePath}
                download="Ajmal-Panthalan-Resume.pdf"
                className="editorial-card editorial-card-hover group flex items-center justify-between rounded-xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F2EAF2] text-[#64486A]">
                    <Download size={17} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                      Resume
                    </p>
                    <p className="text-sm font-medium text-[#202C3B] group-hover:text-[#294F78]">
                      Download active PDF resume
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[#6B7785] transition group-hover:text-[#294F78]"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>

          {/* Inquiry Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="editorial-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-[#202C3B]">
                  Send a message directly
                </h3>
                <p className="mt-1.5 text-sm text-[#526071]">
                  Delivered privately to my inbox. No personal data is shared publicly.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#202C3B]">Your name</span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      placeholder="Alex Rivera"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full rounded-lg border border-[#D4D0C5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#202C3B] placeholder-[#8C99A6] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#202C3B]">Email address</span>
                    <input
                      type="email"
                      required
                      placeholder="alex@company.com"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      className="w-full rounded-lg border border-[#D4D0C5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#202C3B] placeholder-[#8C99A6] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15"
                    />
                  </label>
                </div>

                <label className="mt-4 block space-y-1.5">
                  <span className="text-xs font-medium text-[#202C3B]">Subject</span>
                  <input
                    type="text"
                    placeholder="AI/ML Internship Opportunity"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-[#D4D0C5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#202C3B] placeholder-[#8C99A6] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15"
                  />
                </label>

                <label className="mt-4 block space-y-1.5">
                  <span className="text-xs font-medium text-[#202C3B]">Message</span>
                  <textarea
                    required
                    minLength={10}
                    rows={5}
                    placeholder="Share a brief note about the role, project, or question..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-lg border border-[#D4D0C5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#202C3B] placeholder-[#8C99A6] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15"
                  />
                </label>

                {submitState && (
                  <div
                    role="status"
                    className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
                      submitState.type === "success"
                        ? "border-[#BFD2C0] bg-[#E9EFE9] text-[#2B4B32]"
                        : "border-[#E3C1C1] bg-[#FBF0F0] text-[#7D2B2B]"
                    }`}
                  >
                    {submitState.text}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#294F78] px-6 py-2.5 text-sm font-medium text-white shadow-subtle transition hover:bg-[#1F3E60] active:scale-[0.98] disabled:opacity-60"
                >
                  <Send size={14} aria-hidden="true" />
                  <span>{submitting ? "Sending…" : "Send Message"}</span>
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
