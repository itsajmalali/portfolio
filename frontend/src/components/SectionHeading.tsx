type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  headingId?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  headingId,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p
        className={`inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#294F78] ${
          centered ? "justify-center" : ""
        }`}
      >
        <span aria-hidden="true" className="h-px w-6 bg-[#294F78]/50" />
        <span>{eyebrow}</span>
        {centered && <span aria-hidden="true" className="h-px w-6 bg-[#294F78]/50" />}
      </p>
      <h2
        id={headingId}
        className="mt-3 font-display text-3xl font-normal leading-[1.22] text-[#202C3B] sm:text-4xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-[15px] leading-[1.7] text-[#526071] sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
