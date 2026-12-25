import { Award, Calendar, ExternalLink, FileText } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function CertificationsSection() {
  const { profile } = usePortfolio();

  if (profile.certifications.length === 0) {
    return null;
  }

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-section-heading"
      className="section-rule relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Certifications"
            title="Verified coursework & credentials"
            description="Completed technical certifications and formal online study."
            headingId="certifications-section-heading"
          />
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {profile.certifications.map((cert, idx) => {
            const viewUrl = cert.certificatePdfUrl || cert.certificateImageUrl;

            return (
              <Reveal key={`${cert.title}-${idx}`} delay={idx * 0.04}>
                <article className="editorial-card editorial-card-hover flex h-full flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E0D1E2] bg-[#F2EAF2] text-[#64486A]">
                        <Award size={19} aria-hidden="true" />
                      </div>
                      <span className="rounded-md bg-[#E9EFE9] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#355A3D]">
                        {cert.status}
                      </span>
                    </div>

                    {cert.certificateImageUrl && (
                      <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#ECEAE3] bg-[#F8F7F3]">
                        <img
                          src={cert.certificateImageUrl}
                          alt={`${cert.title} certificate`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64486A]">
                      {cert.provider}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#202C3B]">
                      {cert.title}
                    </h3>

                    {cert.issueDate && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-[#526071]">
                        <Calendar size={12} aria-hidden="true" />
                        <span>Issued {cert.issueDate}</span>
                      </p>
                    )}

                    {cert.description && (
                      <p className="mt-3 text-sm leading-relaxed text-[#526071]">
                        {cert.description}
                      </p>
                    )}
                  </div>

                  {(viewUrl || cert.verificationUrl) && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-[#ECEAE3] pt-4 text-xs font-medium">
                      {viewUrl && (
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#294F78] hover:underline"
                        >
                          <FileText size={13} aria-hidden="true" />
                          <span>View Certificate</span>
                        </a>
                      )}
                      {cert.verificationUrl && (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#294F78] hover:underline"
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                          <span>Verify Credential</span>
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
