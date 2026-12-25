import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import type { AnalyticsSummary } from "../types";
import { AdminCard, EmptyState } from "../components/UI";

export default function AnalyticsPanel() {
  const [granularity, setGranularity] = useState<"daily" | "weekly" | "monthly">("daily");
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    apiRequest<AnalyticsSummary>(`/api/admin/analytics?granularity=${granularity}`)
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load analytics.")
      );
  }, [granularity]);

  const maxVal = data
    ? Math.max(
        1,
        ...data.series.map(
          (p) => p.page_views + p.project_views + p.resume_downloads + p.contact_submissions
        )
      )
    : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-[#526071]">
            Privacy-conscious activity metrics (daily rotating salted hashes — no raw IP storage).
          </p>
        </div>

        <div className="flex gap-1.5 rounded-lg border border-[#E3E0D7] bg-white p-1">
          {(["daily", "weekly", "monthly"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                granularity === g
                  ? "bg-[#294F78] text-white"
                  : "text-[#526071] hover:text-[#202C3B]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {error && <AdminCard className="text-sm text-[#8A2C2C]">{error}</AdminCard>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Page Views", value: data.totals.page_views, color: "text-[#294F78]" },
              { label: "Project Views", value: data.totals.project_views, color: "text-[#64486A]" },
              { label: "Resume Downloads", value: data.totals.resume_downloads, color: "text-[#355A3D]" },
              { label: "Contact Submissions", value: data.totals.contact_submissions, color: "text-[#7A5117]" },
            ].map((item) => (
              <AdminCard key={item.label}>
                <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#526071]">
                  {item.label}
                </p>
                <p className={`mt-2 font-display text-3xl font-bold ${item.color}`}>
                  {item.value}
                </p>
              </AdminCard>
            ))}
          </div>

          <AdminCard>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <h2 className="font-display text-base font-bold capitalize text-[#202C3B]">
                {granularity} Activity
              </h2>
              <div className="flex flex-wrap gap-3 font-mono text-[10px] text-[#526071]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#294F78]" /> Pages
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#6E5673]" /> Projects
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#4B6E52]" /> Resumes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#B08346]" /> Contact
                </span>
              </div>
            </div>

            <div className="flex h-56 items-end gap-2 overflow-x-auto pb-2">
              {data.series.map((point) => {
                const total =
                  point.page_views +
                  point.project_views +
                  point.resume_downloads +
                  point.contact_submissions;
                const containerH = total > 0 ? Math.max(8, (total / maxVal) * 100) : 2;
                const pct = (v: number) => (total > 0 ? (v / total) * 100 : 0);

                return (
                  <div
                    key={point.period}
                    title={`${point.period}: ${point.page_views} pages, ${point.project_views} projects, ${point.resume_downloads} resumes, ${point.contact_submissions} messages`}
                    className="flex min-w-[2.2rem] flex-1 flex-col items-center gap-2"
                  >
                    <span className="font-mono text-[10px] text-[#526071]">
                      {total > 0 ? total : ""}
                    </span>
                    <div className="flex h-40 w-full max-w-[30px] items-end overflow-hidden rounded-t-md bg-[#F2F0EA]">
                      <div
                        style={{ height: `${containerH}%` }}
                        className="flex w-full flex-col justify-end overflow-hidden rounded-t-md"
                      >
                        {point.contact_submissions > 0 && (
                          <div style={{ height: `${pct(point.contact_submissions)}%` }} className="bg-[#B08346]" />
                        )}
                        {point.resume_downloads > 0 && (
                          <div style={{ height: `${pct(point.resume_downloads)}%` }} className="bg-[#4B6E52]" />
                        )}
                        {point.project_views > 0 && (
                          <div style={{ height: `${pct(point.project_views)}%` }} className="bg-[#6E5673]" />
                        )}
                        {point.page_views > 0 && (
                          <div style={{ height: `${pct(point.page_views)}%` }} className="bg-[#294F78]" />
                        )}
                        {total === 0 && <div className="h-full w-full bg-[#DCD9CF]" />}
                      </div>
                    </div>
                    <span className="truncate font-mono text-[9px] text-[#6B7785]">
                      {point.period.slice(-5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-display text-base font-bold text-[#202C3B]">
              Top Viewed Projects
            </h2>
            {data.top_projects.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No project views yet"
                  description="Case study views will appear here once visitors inspect your published projects."
                />
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {data.top_projects.map((p) => (
                  <div
                    key={p.project_slug}
                    className="flex items-center justify-between rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] px-4 py-2.5"
                  >
                    <span className="font-mono text-xs text-[#294F78]">/{p.project_slug}</span>
                    <span className="font-mono text-sm font-semibold text-[#202C3B]">
                      {p.views} views
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </>
      )}
    </div>
  );
}
