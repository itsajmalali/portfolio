import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest } from "../api";
import type { AccentColor, ProjectImage, ProjectMetric, ProjectRecord, ProjectType } from "../types";
import {
  AdminCard,
  Button,
  ConfirmModal,
  EmptyState,
  Field,
  Input,
  OrderingBar,
  Select,
  StatusBadge,
  TextArea,
  UploadInput,
} from "../components/UI";

type NotifyFn = (type: "success" | "error", message: string) => void;
const PAGE_SIZE = 10;

type ProjectDraft = {
  id?: number;
  title: string;
  slug: string;
  short_description: string;
  tagline: string;
  detailed_description: string;
  category: string;
  project_type: ProjectType;
  role: string;
  status_label: string;
  github_url: string;
  live_demo_url: string;
  thumbnail_url: string;
  architecture_diagram_url: string;
  dataset_description: string;
  dataset_note_title: string;
  dataset_note_body: string;
  model_name: string;
  approach: string;
  model_selection: string;
  challenges: string;
  results: string;
  deployment_notes: string;
  featuresText: string;
  limitationsText: string;
  technologiesText: string;
  metrics: ProjectMetric[];
  images: ProjectImage[];
  is_featured: boolean;
  is_secondary: boolean;
  publish_status: "draft" | "published";
};

const EMPTY_DRAFT: ProjectDraft = {
  title: "",
  slug: "",
  short_description: "",
  tagline: "",
  detailed_description: "",
  category: "AI/ML",
  project_type: "ai_ml",
  role: "",
  status_label: "Open Source",
  github_url: "",
  live_demo_url: "",
  thumbnail_url: "",
  architecture_diagram_url: "",
  dataset_description: "",
  dataset_note_title: "",
  dataset_note_body: "",
  model_name: "",
  approach: "",
  model_selection: "",
  challenges: "",
  results: "",
  deployment_notes: "",
  featuresText: "",
  limitationsText: "",
  technologiesText: "",
  metrics: [],
  images: [],
  is_featured: false,
  is_secondary: false,
  publish_status: "draft",
};

function toDraft(p: ProjectRecord): ProjectDraft {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    short_description: p.short_description,
    tagline: p.tagline,
    detailed_description: p.detailed_description,
    category: p.category,
    project_type: p.project_type,
    role: p.role,
    status_label: p.status_label,
    github_url: p.github_url ?? "",
    live_demo_url: p.live_demo_url ?? "",
    thumbnail_url: p.thumbnail_url ?? "",
    architecture_diagram_url: p.architecture_diagram_url ?? "",
    dataset_description: p.dataset_description,
    dataset_note_title: p.dataset_note_title ?? "",
    dataset_note_body: p.dataset_note_body ?? "",
    model_name: p.model_name ?? "",
    approach: p.approach,
    model_selection: p.model_selection,
    challenges: p.challenges,
    results: p.results,
    deployment_notes: p.deployment_notes,
    featuresText: p.features.join("\n"),
    limitationsText: p.limitations.join("\n"),
    technologiesText: p.technologies.map((t) => t.name).join(", "),
    metrics: p.metrics.map((m) => ({ ...m })),
    images: p.images.map((img) => ({ ...img })),
    is_featured: p.is_featured,
    is_secondary: p.is_secondary,
    publish_status: p.publish_status,
  };
}

export default function ProjectsPanel({ notify }: { notify: NotifyFn }) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [orderMode, setOrderMode] = useState<"auto" | "manual">("auto");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | ProjectType>("all");
  const [page, setPage] = useState(1);

  const [draft, setDraft] = useState<ProjectDraft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const loadProjects = async () => {
    try {
      const [list, modes] = await Promise.all([
        apiRequest<ProjectRecord[]>("/api/admin/projects"),
        apiRequest<Record<string, "auto" | "manual">>("/api/admin/ordering-modes"),
      ]);
      setProjects(list);
      setOrderMode(modes.projects ?? "auto");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load projects.");
    }
  };

  useEffect(() => {
    void loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.publish_status !== statusFilter) return false;
      if (typeFilter !== "all" && p.project_type !== typeFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.slug} ${p.category} ${p.technologies.map((t) => t.name).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, search, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const canReorder = !search.trim() && statusFilter === "all" && typeFilter === "all";

  const updateDraft = (patch: Partial<ProjectDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setDirty(true);
  };

  const requestClose = () => {
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    setDraft(null);
  };

  const saveDraft = async () => {
    if (!draft) return;
    if (!draft.title.trim() || !draft.slug.trim()) {
      notify("error", "Title and URL slug are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: draft.title.trim(),
        slug: draft.slug.trim().toLowerCase(),
        short_description: draft.short_description,
        tagline: draft.tagline,
        detailed_description: draft.detailed_description,
        category: draft.category,
        project_type: draft.project_type,
        role: draft.role,
        status_label: draft.status_label,
        github_url: draft.github_url || null,
        live_demo_url: draft.live_demo_url || null,
        thumbnail_url: draft.thumbnail_url || null,
        architecture_diagram_url: draft.architecture_diagram_url || null,
        dataset_description: draft.dataset_description,
        dataset_note_title: draft.dataset_note_title || null,
        dataset_note_body: draft.dataset_note_body || null,
        model_name: draft.model_name || null,
        approach: draft.approach,
        model_selection: draft.model_selection,
        challenges: draft.challenges,
        results: draft.results,
        deployment_notes: draft.deployment_notes,
        features: draft.featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
        limitations: draft.limitationsText.split("\n").map((s) => s.trim()).filter(Boolean),
        technologies: draft.technologiesText.split(",").map((s) => s.trim()).filter(Boolean),
        metrics: draft.metrics
          .filter((m) => m.label.trim() && m.value.trim())
          .map((m, idx) => ({
            label: m.label.trim(),
            value: m.value.trim(),
            context: m.context || null,
            accent: m.accent,
            display_order: idx,
          })),
        images: draft.images
          .filter((img) => img.image_url.trim())
          .map((img, idx) => ({
            image_url: img.image_url.trim(),
            caption: img.caption || null,
            alt_text: img.alt_text || null,
            is_cover: img.is_cover,
            display_order: idx,
          })),
        is_featured: draft.is_featured,
        is_secondary: draft.is_secondary,
        publish_status: draft.publish_status,
      };

      if (draft.id) {
        await apiRequest(`/api/admin/projects/${draft.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify("success", "Project updated.");
      } else {
        await apiRequest("/api/admin/projects", {
          method: "POST",
          body: JSON.stringify({ ...payload, display_order: projects.length }),
        });
        notify("success", "Project created.");
      }
      setDraft(null);
      setDirty(false);
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProjectRecord) => {
    try {
      const next = p.publish_status === "published" ? "draft" : "published";
      await apiRequest(`/api/admin/projects/${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({ publish_status: next }),
      });
      notify("success", `Project ${next === "published" ? "published" : "moved to draft"}.`);
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Status update failed.");
    }
  };

  const duplicateProject = async (p: ProjectRecord) => {
    try {
      await apiRequest(`/api/admin/projects/${p.id}/duplicate`, { method: "POST" });
      notify("success", `Duplicated "${p.title}" as a draft.`);
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Duplicate failed.");
    }
  };

  const moveProject = async (projectId: number, dir: -1 | 1) => {
    const idx = projects.findIndex((p) => p.id === projectId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[idx], next[target]] = [next[target], next[idx]];
    setProjects(next);
    setOrderMode("manual");
    try {
      await apiRequest("/api/admin/projects/reorder", {
        method: "PUT",
        body: JSON.stringify({ ordered_ids: next.map((p) => p.id) }),
      });
    } catch {
      notify("error", "Reorder failed.");
      await loadProjects();
    }
  };

  const restoreAutoOrder = async () => {
    setRestoring(true);
    try {
      const list = await apiRequest<ProjectRecord[]>("/api/admin/projects/auto-order", {
        method: "POST",
      });
      setProjects(list);
      setOrderMode("auto");
      notify("success", "Restored default order (featured projects first).");
    } catch {
      notify("error", "Failed to restore automatic order.");
    } finally {
      setRestoring(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/projects/${deleteTarget.id}`, { method: "DELETE" });
      notify("success", "Project deleted.");
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
            Projects
          </h1>
          <p className="mt-1 text-sm text-[#526071]">
            Manage case studies, model metrics, screenshots, publishing status, and display order.
          </p>
        </div>
        <Button
          onClick={() => {
            setDraft({ ...EMPTY_DRAFT });
            setDirty(false);
          }}
        >
          <Plus size={15} />
          <span>New Project</span>
        </Button>
      </div>

      <OrderingBar
        mode={orderMode}
        description={
          orderMode === "auto"
            ? "Automatic ordering: featured projects appear first."
            : "Manual ordering is active and persisted in the database."
        }
        onRestoreAuto={() => void restoreAutoOrder()}
        restoring={restoring}
      />

      {/* Editor */}
      {draft && (
        <AdminCard className="space-y-5 border-[#294F78]/35">
          <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-lg font-bold text-[#202C3B]">
                {draft.id ? `Edit Project: ${draft.title}` : "Create New Project"}
              </h2>
              {dirty && <StatusBadge status="draft" />}
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close editor"
              className="text-[#6B7785] hover:text-[#202C3B]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Project Title">
              <Input
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  updateDraft({
                    title,
                    slug: draft.id
                      ? draft.slug
                      : title
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, ""),
                  });
                }}
              />
            </Field>
            <Field label="URL Slug" hint="lowercase-with-hyphens">
              <Input
                value={draft.slug}
                onChange={(e) => updateDraft({ slug: e.target.value })}
              />
            </Field>
            <Field label="Display Category">
              <Input
                value={draft.category}
                onChange={(e) => updateDraft({ category: e.target.value })}
              />
            </Field>
            <Field label="Project Type">
              <Select
                value={draft.project_type}
                onChange={(e) => updateDraft({ project_type: e.target.value as ProjectType })}
              >
                <option value="ai_ml">AI / Machine Learning</option>
                <option value="software">Software Development</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Role">
              <Input value={draft.role} onChange={(e) => updateDraft({ role: e.target.value })} />
            </Field>
            <Field label="Status Label">
              <Input
                value={draft.status_label}
                onChange={(e) => updateDraft({ status_label: e.target.value })}
              />
            </Field>
            <Field label="GitHub URL">
              <Input
                value={draft.github_url}
                onChange={(e) => updateDraft({ github_url: e.target.value })}
                placeholder="https://github.com/..."
              />
            </Field>
            <Field label="Live Demo URL (optional)">
              <Input
                value={draft.live_demo_url}
                onChange={(e) => updateDraft({ live_demo_url: e.target.value })}
                placeholder="Leave blank if none"
              />
            </Field>
            <Field label="Model Name">
              <Input
                value={draft.model_name}
                onChange={(e) => updateDraft({ model_name: e.target.value })}
                placeholder="e.g. HistGradientBoostingRegressor"
              />
            </Field>
            <Field label="Publish Status">
              <Select
                value={draft.publish_status}
                onChange={(e) =>
                  updateDraft({ publish_status: e.target.value as "draft" | "published" })
                }
              >
                <option value="draft">Draft (hidden publicly)</option>
                <option value="published">Published (visible publicly)</option>
              </Select>
            </Field>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-[#202C3B]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.is_featured}
                onChange={(e) => updateDraft({ is_featured: e.target.checked })}
                className="accent-[#294F78]"
              />
              <span>Featured project</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.is_secondary}
                onChange={(e) => updateDraft({ is_secondary: e.target.checked })}
                className="accent-[#294F78]"
              />
              <span>Secondary software card</span>
            </label>
          </div>

          <Field label="Tagline">
            <Input value={draft.tagline} onChange={(e) => updateDraft({ tagline: e.target.value })} />
          </Field>
          <Field label="Short Description">
            <TextArea
              rows={2}
              value={draft.short_description}
              onChange={(e) => updateDraft({ short_description: e.target.value })}
            />
          </Field>
          <Field label="Detailed Description / Problem Statement">
            <TextArea
              rows={3}
              value={draft.detailed_description}
              onChange={(e) => updateDraft({ detailed_description: e.target.value })}
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <UploadInput
              label="Thumbnail Image"
              value={draft.thumbnail_url}
              onChange={(url) => updateDraft({ thumbnail_url: url })}
              subdir="projects"
            />
            <UploadInput
              label="Architecture Diagram Image"
              value={draft.architecture_diagram_url}
              onChange={(url) => updateDraft({ architecture_diagram_url: url })}
              subdir="projects"
            />
          </div>

          <Field label="Technologies Used" hint="Comma-separated">
            <Input
              value={draft.technologiesText}
              onChange={(e) => updateDraft({ technologiesText: e.target.value })}
              placeholder="Python, Scikit-learn, Pandas, FastAPI"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Dataset Description">
              <TextArea
                rows={3}
                value={draft.dataset_description}
                onChange={(e) => updateDraft({ dataset_description: e.target.value })}
              />
            </Field>
            <Field label="Approach">
              <TextArea
                rows={3}
                value={draft.approach}
                onChange={(e) => updateDraft({ approach: e.target.value })}
              />
            </Field>
            <Field label="Model Selection">
              <TextArea
                rows={3}
                value={draft.model_selection}
                onChange={(e) => updateDraft({ model_selection: e.target.value })}
              />
            </Field>
            <Field label="Challenges">
              <TextArea
                rows={3}
                value={draft.challenges}
                onChange={(e) => updateDraft({ challenges: e.target.value })}
              />
            </Field>
            <Field label="Results">
              <TextArea
                rows={3}
                value={draft.results}
                onChange={(e) => updateDraft({ results: e.target.value })}
              />
            </Field>
            <Field label="Deployment Notes">
              <TextArea
                rows={3}
                value={draft.deployment_notes}
                onChange={(e) => updateDraft({ deployment_notes: e.target.value })}
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Dataset Caveat Title (optional)">
              <Input
                value={draft.dataset_note_title}
                onChange={(e) => updateDraft({ dataset_note_title: e.target.value })}
                placeholder="e.g. Small Experimental Dataset (20 Records)"
              />
            </Field>
            <Field label="Dataset Caveat Body (optional)">
              <Input
                value={draft.dataset_note_body}
                onChange={(e) => updateDraft({ dataset_note_body: e.target.value })}
              />
            </Field>
            <Field label="Key Features" hint="One per line">
              <TextArea
                rows={3}
                value={draft.featuresText}
                onChange={(e) => updateDraft({ featuresText: e.target.value })}
              />
            </Field>
            <Field label="Limitations & Next Steps" hint="One per line">
              <TextArea
                rows={3}
                value={draft.limitationsText}
                onChange={(e) => updateDraft({ limitationsText: e.target.value })}
              />
            </Field>
          </div>

          {/* Metrics Editor */}
          <div className="space-y-3 rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#202C3B]">Model Performance Metrics</p>
              <Button
                variant="secondary"
                type="button"
                onClick={() =>
                  updateDraft({
                    metrics: [
                      ...draft.metrics,
                      {
                        label: "",
                        value: "",
                        context: "",
                        accent: "blue",
                        display_order: draft.metrics.length,
                      },
                    ],
                  })
                }
              >
                <Plus size={13} />
                <span>Add Metric</span>
              </Button>
            </div>
            {draft.metrics.map((m, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-5">
                <Input
                  placeholder="Label (MAE)"
                  value={m.label}
                  onChange={(e) => {
                    const next = [...draft.metrics];
                    next[idx] = { ...m, label: e.target.value };
                    updateDraft({ metrics: next });
                  }}
                />
                <Input
                  placeholder="Value (6.33)"
                  value={m.value}
                  onChange={(e) => {
                    const next = [...draft.metrics];
                    next[idx] = { ...m, value: e.target.value };
                    updateDraft({ metrics: next });
                  }}
                />
                <Input
                  placeholder="Context"
                  value={m.context ?? ""}
                  onChange={(e) => {
                    const next = [...draft.metrics];
                    next[idx] = { ...m, context: e.target.value };
                    updateDraft({ metrics: next });
                  }}
                />
                <Select
                  value={m.accent}
                  onChange={(e) => {
                    const next = [...draft.metrics];
                    next[idx] = { ...m, accent: e.target.value as AccentColor };
                    updateDraft({ metrics: next });
                  }}
                >
                  <option value="blue">Steel Blue</option>
                  <option value="violet">Muted Lilac</option>
                  <option value="cyan">Soft Sage</option>
                </Select>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() =>
                    updateDraft({ metrics: draft.metrics.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            ))}
          </div>

          {/* Screenshots Gallery Editor */}
          <div className="space-y-3 rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#202C3B]">Screenshots Gallery</p>
              <Button
                variant="secondary"
                type="button"
                onClick={() =>
                  updateDraft({
                    images: [
                      ...draft.images,
                      {
                        image_url: "",
                        caption: "",
                        alt_text: "",
                        is_cover: false,
                        display_order: draft.images.length,
                      },
                    ],
                  })
                }
              >
                <Plus size={13} />
                <span>Add Screenshot</span>
              </Button>
            </div>
            {draft.images.map((img, idx) => (
              <div key={idx} className="grid gap-3 rounded-lg border border-[#E3E0D7] bg-white p-3 md:grid-cols-2">
                <UploadInput
                  label={`Screenshot ${idx + 1}`}
                  value={img.image_url}
                  onChange={(url) => {
                    const next = [...draft.images];
                    next[idx] = { ...img, image_url: url };
                    updateDraft({ images: next });
                  }}
                  subdir="projects"
                />
                <div className="space-y-2">
                  <Field label="Caption">
                    <Input
                      value={img.caption ?? ""}
                      onChange={(e) => {
                        const next = [...draft.images];
                        next[idx] = { ...img, caption: e.target.value };
                        updateDraft({ images: next });
                      }}
                    />
                  </Field>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() =>
                        updateDraft({ images: draft.images.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 size={13} />
                      <span>Remove</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#ECEAE3] pt-4">
            <Button variant="secondary" onClick={requestClose}>
              Cancel
            </Button>
            <Button onClick={saveDraft} loading={saving}>
              <Save size={14} />
              <span>{draft.id ? "Save Changes" : "Create Project"}</span>
            </Button>
          </div>
        </AdminCard>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-2.5 text-[#8C99A6]" />
          <Input
            placeholder="Search projects, slug, stack..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "all" | "published" | "draft");
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </Select>
        <Select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as "all" | ProjectType);
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="all">All types</option>
          <option value="ai_ml">AI / ML</option>
          <option value="software">Software</option>
          <option value="other">Other</option>
        </Select>
      </div>

      {/* Table */}
      <AdminCard>
        {paged.length === 0 ? (
          <EmptyState
            title="No projects match"
            description="Adjust your search or create a new AI/ML or software project."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3E0D7] font-mono text-[10px] uppercase tracking-wider text-[#526071]">
                  <th className="pb-3 pr-4">Order</th>
                  <th className="pb-3 pr-4">Project</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE3]">
                {paged.map((p) => {
                  const realIdx = projects.findIndex((x) => x.id === p.id);
                  return (
                    <tr key={p.id} className="hover:bg-[#F8F7F3]/70">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            disabled={!canReorder || realIdx <= 0}
                            onClick={() => void moveProject(p.id, -1)}
                            aria-label={`Move ${p.title} up`}
                          >
                            <ArrowUp size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            disabled={!canReorder || realIdx === projects.length - 1}
                            onClick={() => void moveProject(p.id, 1)}
                            aria-label={`Move ${p.title} down`}
                          >
                            <ArrowDown size={13} />
                          </Button>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-[#202C3B]">{p.title}</p>
                          {p.is_featured && <StatusBadge status="featured" />}
                        </div>
                        <p className="font-mono text-[11px] text-[#6B7785]">/{p.slug}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#526071]">
                        {p.project_type === "ai_ml"
                          ? "AI / ML"
                          : p.project_type === "software"
                          ? "Software"
                          : "Other"}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={p.publish_status} />
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <a
                            href={
                              p.publish_status === "published"
                                ? `/projects/${p.slug}`
                                : `/projects/${p.slug}?preview=1`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            title={
                              p.publish_status === "published"
                                ? "View live case study"
                                : "Preview draft (admin only)"
                            }
                            className="inline-flex items-center rounded-lg border border-[#D4D0C5] bg-white px-2.5 py-2 text-xs text-[#202C3B] hover:border-[#294F78]/45"
                          >
                            {p.publish_status === "published" ? (
                              <ExternalLink size={13} />
                            ) : (
                              <Eye size={13} />
                            )}
                          </a>
                          <Button
                            variant="secondary"
                            onClick={() => void duplicateProject(p)}
                            title="Duplicate as draft"
                          >
                            <Copy size={13} />
                          </Button>
                          <Button variant="secondary" onClick={() => void togglePublish(p)}>
                            {p.publish_status === "published" ? "Unpublish" : "Publish"}
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setDraft(toDraft(p));
                              setDirty(false);
                            }}
                            title="Edit"
                          >
                            <Pencil size={13} />
                          </Button>
                          <Button
                            variant="danger"
                            onClick={() => setDeleteTarget(p)}
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-[#ECEAE3] pt-4 text-xs text-[#526071]">
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span>
              Page {page} of {totalPages}
            </span>
            <Button
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </AdminCard>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete project?"
        message={`Permanently delete "${deleteTarget?.title}" and its technologies, metrics, and images?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={confirmDiscard}
        title="Discard unsaved changes?"
        message="You have unsaved edits in this project form. Closing now will lose them."
        confirmLabel="Discard Changes"
        onConfirm={() => {
          setConfirmDiscard(false);
          setDirty(false);
          setDraft(null);
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </div>
  );
}
