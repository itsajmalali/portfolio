import { motion } from "framer-motion";
import type { ChartBar } from "../types/portfolio";

export default function MetricsChart({ data }: { data: ChartBar[] }) {
  const maxValue = Math.max(...data.flatMap((d) => [d.singleStep, d.recursive]), 10);
  const scaleMax = Math.ceil(maxValue * 1.15);

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#202C3B]">
            Error Comparison
          </p>
          <p className="mt-0.5 text-xs text-[#526071]">
            Lower error indicates tighter fit
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] text-[#526071]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#294F78]" />
            Standard
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#6E5673]" />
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
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#202C3B]">
                  {row.metric}
                </span>
                <span className="truncate text-[11px] text-[#526071]">{row.note}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E3E0D7]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${singlePct}%` }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#294F78]"
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-semibold text-[#294F78]">
                    {row.singleStep}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E3E0D7]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${recursivePct}%` }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.7, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#6E5673]"
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-semibold text-[#6E5673]">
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
