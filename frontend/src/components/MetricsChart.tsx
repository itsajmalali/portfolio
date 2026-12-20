import { motion } from "framer-motion";
import type { ChartBar } from "../data/projects";

export default function MetricsChart({ data }: { data: ChartBar[] }) {
  const maxValue = Math.max(
    ...data.flatMap((d) => [d.singleStep, d.recursive]),
    10
  );
  const scaleMax = Math.ceil(maxValue * 1.15);

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#060913]/85 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
            Error Comparison
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Standard vs. recursive forecast (lower is better)
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-blue-400" />
            Standard
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-violet-400" />
            Recursive
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {data.map((row) => {
          const singlePct = (row.singleStep / scaleMax) * 100;
          const recursivePct = (row.recursive / scaleMax) * 100;

          return (
            <div key={row.metric}>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="font-mono text-xs font-semibold text-white">
                  {row.metric}
                </span>
                <span className="text-[11px] text-slate-500">{row.note}</span>
              </div>

              <div className="space-y-2">
                {/* Single-step bar */}
                <div className="flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${singlePct}%` }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-medium text-blue-300">
                    {row.singleStep}
                  </span>
                </div>

                {/* Recursive bar */}
                <div className="flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${recursivePct}%` }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.75,
                        delay: 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400"
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-medium text-violet-300">
                    {row.recursive}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
