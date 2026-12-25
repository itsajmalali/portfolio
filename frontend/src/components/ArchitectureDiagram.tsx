import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { ArchitectureNode } from "../types/portfolio";

const ACCENT_MAP: Record<
  ArchitectureNode["accent"],
  { activeBorder: string; activeBg: string; step: string; badge: string }
> = {
  blue: {
    activeBorder: "border-[#294F78]",
    activeBg: "bg-[#E8EEF5]",
    step: "text-[#294F78]",
    badge: "bg-[#E8EEF5] text-[#294F78]",
  },
  violet: {
    activeBorder: "border-[#64486A]",
    activeBg: "bg-[#F2EAF2]",
    step: "text-[#64486A]",
    badge: "bg-[#F2EAF2] text-[#64486A]",
  },
  cyan: {
    activeBorder: "border-[#355A3D]",
    activeBg: "bg-[#E9EFE9]",
    step: "text-[#355A3D]",
    badge: "bg-[#E9EFE9] text-[#355A3D]",
  },
};

export default function ArchitectureDiagram({
  nodes,
  title = "End-to-End Forecasting Pipeline",
}: {
  nodes: ArchitectureNode[];
  title?: string;
}) {
  const [selectedId, setSelectedId] = useState<string>(nodes[2]?.id ?? nodes[0]?.id ?? "");
  const selected = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  if (!selected) return null;

  return (
    <div className="rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#202C3B]">
          {title}
        </p>
        <p className="text-[11px] text-[#526071]">Select a stage to inspect</p>
      </div>

      <div className="grid gap-2.5 md:grid-cols-5 md:gap-2">
        {nodes.map((node, idx) => {
          const active = node.id === selected.id;
          const style = ACCENT_MAP[node.accent] ?? ACCENT_MAP.blue;

          return (
            <div key={node.id} className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedId(node.id)}
                aria-pressed={active}
                className={`flex h-full w-full min-w-0 flex-col justify-between rounded-lg border p-3 text-left transition ${
                  active
                    ? `${style.activeBorder} ${style.activeBg}`
                    : "border-[#E3E0D7] bg-white hover:border-[#B9C5D1]"
                }`}
              >
                <span className={`font-mono text-[10px] font-semibold ${style.step}`}>
                  {node.step}
                </span>
                <div className="mt-2.5 min-w-0">
                  <p className="font-sans text-[13px] font-semibold leading-snug text-[#202C3B]">
                    {node.title}
                  </p>
                  <p className="mt-1 break-words font-mono text-[10px] leading-tight text-[#526071]">
                    {node.subtitle}
                  </p>
                </div>
              </button>

              {idx < nodes.length - 1 && (
                <ChevronRight
                  size={14}
                  aria-hidden="true"
                  className="hidden shrink-0 text-[#9AA5B1] md:block"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3.5 rounded-lg border border-[#E3E0D7] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
              (ACCENT_MAP[selected.accent] ?? ACCENT_MAP.blue).badge
            }`}
          >
            STEP {selected.step}
          </span>
          <p className="text-sm font-semibold text-[#202C3B]">
            {selected.title}{" "}
            <span className="font-normal text-[#526071]">— {selected.subtitle}</span>
          </p>
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#526071]">
          {selected.detail}
        </p>
      </div>
    </div>
  );
}
