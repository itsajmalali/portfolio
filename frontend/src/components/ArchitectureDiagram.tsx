import { useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { ArchitectureNode } from "../data/projects";

const ACCENT_STYLES: Record<
  ArchitectureNode["accent"],
  { ring: string; activeBg: string; step: string; bar: string }
> = {
  blue: {
    ring: "border-blue-400/50",
    activeBg: "bg-blue-500/12",
    step: "text-blue-300",
    bar: "from-blue-500 to-blue-400",
  },
  violet: {
    ring: "border-violet-400/50",
    activeBg: "bg-violet-500/12",
    step: "text-violet-300",
    bar: "from-violet-500 to-violet-400",
  },
  cyan: {
    ring: "border-cyan-400/50",
    activeBg: "bg-cyan-500/12",
    step: "text-cyan-300",
    bar: "from-cyan-500 to-cyan-400",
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
    <div className="rounded-2xl border border-white/[0.08] bg-[#060913]/85 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
          {title}
        </p>
        <p className="font-mono text-[11px] text-slate-500">
          Select a stage to inspect
        </p>
      </div>

      {/* Horizontal pipeline on desktop, stacked on mobile */}
      <div className="grid gap-2.5 md:grid-cols-5 md:gap-2">
        {nodes.map((node, idx) => {
          const active = node.id === selected.id;
          const style = ACCENT_STYLES[node.accent];

          return (
            <div key={node.id} className="relative flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedId(node.id)}
                aria-pressed={active}
                className={`group relative flex h-full w-full min-w-0 flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition ${
                  active
                    ? `${style.ring} ${style.activeBg} shadow-[0_0_24px_-12px_rgba(59,130,246,0.55)]`
                    : "border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] font-semibold ${style.step}`}
                  >
                    {node.step}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${style.bar} ${
                      active ? "opacity-100" : "opacity-40"
                    }`}
                  />
                </div>
                <div className="mt-3 min-w-0">
                  <p className="font-display text-[13px] font-semibold leading-snug text-white">
                    {node.title}
                  </p>
                  <p className="mt-1 break-words font-mono text-[10px] leading-tight text-slate-400">
                    {node.subtitle}
                  </p>
                </div>
              </button>

              {idx < nodes.length - 1 && (
                <ChevronRight
                  size={14}
                  aria-hidden="true"
                  className="hidden shrink-0 text-slate-600 md:block"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Selected node details */}
      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 inline-flex shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-semibold ${
              ACCENT_STYLES[selected.accent].step
            }`}
          >
            STEP {selected.step}
          </span>
          <div>
            <p className="text-sm font-medium text-white">
              {selected.title}{" "}
              <span className="text-slate-500">— {selected.subtitle}</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300/90 sm:text-[13px]">
              {selected.detail}
            </p>
          </div>
        </div>
        <ArrowRight
          size={15}
          aria-hidden="true"
          className="hidden shrink-0 text-slate-500 sm:block"
        />
      </div>
    </div>
  );
}
