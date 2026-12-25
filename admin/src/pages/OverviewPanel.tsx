import { useEffect, useState } from "react";
import {
  Award,
  Download,
  Eye,
  FolderGit2,
  Inbox,
  Mail,
  Sparkles,
  Wrench,
} from "lucide-react";
import { apiRequest } from "../api";
import type { DashboardOverview } from "../types";
import { AdminCard, EmptyState, StatusBadge } from "../components/UI";

export default function OverviewPanel({
  onNavigate,
}: {
  onNavigate: (tab: string) => void;
}) {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<DashboardOverview>("/api/admin/overview")
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load overview.")
      );
  }, []);

  if (error) {
    return <AdminCard className="text-sm text-[#8A2C2C]">{error}</AdminCard>;
  }
  if (!data) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-[#EAE7DF]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-[#E3E0D7] bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Projects",
      value: data.total_projects,
      sub: `${data.published_projects} published · ${data.draft_projects} draft`,
      icon: FolderGit2,
      accent: "bg-[#E8EEF5] text-[#294F78] border-[#CFDCEB]",
      tab: "projects",
    },
    {
      label: "Total Skills",
      value: data.total_skills,
      sub: "Across categories",
      icon: Wrench,
      accent: "bg-[#F2EAF2] text-[#64486A] border-[#E0D1E2]",
      tab: "skills",
    },
    {
      label: "Certifications",
      value: data.total_certifications,
      sub: "Verified credentials",
      icon: Award,
      accent: "bg-[#E9EFE9] text-[#355A3D] border-[#CEDCCF]",
      tab: "career",
    },
    {
      label: "Contact Messages",
      value: data.total_contact_messages,
      sub: `${data.unread_messages} unread`,
      icon: Inbox,
      accent: "bg-[#E8EEF5] text-[#294F78] border-[#CFDCEB]",
      tab: "inbox",
    },
    {
      label: "Unread Messages",
      value: data.unread_messages,
      sub: "Awaiting response",
      icon: Mail,
      accent: "bg-[#FBF6EC] text-[#7A5117] border-[#E6D5B8]",
      tab: "inbox",
    },
    {
      label: "Portfolio Page Views",
      value: data.portfolio_page_views,
      sub: "Privacy-conscious",
      icon: Eye,
      accent: "bg-[#E8EEF5] text-[#294F78] border-[#CFDCEB]",
      tab: "analytics",
    },
    {
      label: "Project Views",
      value: data.project_views,
      sub: "Case study opens",
      icon: Sparkles,
      accent: "bg-[#F2EAF2] text-[#64486A] border-[#E0D1E2]",
      tab: "analytics",
    },
    {
      label: "Resume Downloads",
      value: data.resume_downloads,
      sub: "Active PDF downloads",
      icon: Download,
      accent: "bg-[#E9EFE9] text-[#355A3D] border-[#CEDCCF]",
      tab: "resumes",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-[#526071]">
          Live metrics read directly from your portfolio database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="group rounded-2xl border border-[#E3E0D7] bg-white p-5 text-left shadow-[0_1px_2px_rgba(32,44,59,0.04)] transition hover:border-[#294F78]/40 hover:shadow-[0_12px_28px_-18px_rgba(41,79,120,0.22)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#526071]">
                  {card.label}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${card.accent}`}
                >
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-[#202C3B]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#6B7785]">{card.sub}</p>
            </button>
          );
        })}
      </div>

      <AdminCard>
        <h2 className="font-display text-base font-bold text-[#202C3B]">
          Recently Updated Content
        </h2>
        {data.recently_updated.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No recent updates"
              description="Changes you save across projects, experience, certifications, and skills will appear here."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3E0D7] font-mono text-[10px] font-medium uppercase tracking-wider text-[#526071]">
                  <th className="pb-2.5 pr-4">Type</th>
                  <th className="pb-2.5 pr-4">Title</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE3]">
                {data.recently_updated.map((item) => (
                  <tr key={`${item.entity_type}-${item.id}`} className="hover:bg-[#F8F7F3]/70">
                    <td className="py-3 pr-4 font-mono text-xs capitalize text-[#294F78]">
                      {item.entity_type}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#202C3B]">{item.title}</td>
                    <td className="py-3 pr-4">
                      {item.publish_status && <StatusBadge status={item.publish_status} />}
                    </td>
                    <td className="py-3 text-xs text-[#526071]">
                      {new Date(item.updated_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
