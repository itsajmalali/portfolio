import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { apiRequest } from "../api";
import type { AccentColor, SkillCategoryRecord, SkillItem } from "../types";
import {
  AdminCard,
  Button,
  ConfirmModal,
  EmptyState,
  Field,
  Input,
  Select,
  StatusBadge,
} from "../components/UI";

type NotifyFn = (type: "success" | "error", message: string) => void;

export default function SkillsPanel({ notify }: { notify: NotifyFn }) {
  const [categories, setCategories] = useState<SkillCategoryRecord[]>([]);
  const [search, setSearch] = useState("");
  const [newCat, setNewCat] = useState({
    name: "",
    slug: "",
    subtitle: "",
    icon: "code",
    accent: "blue" as AccentColor,
  });
  const [skillInputs, setSkillInputs] = useState<Record<number, string>>({});
  const [deleteCat, setDeleteCat] = useState<SkillCategoryRecord | null>(null);
  const [deleteSkill, setDeleteSkill] = useState<SkillItem | null>(null);

  const loadCategories = async () => {
    try {
      const data = await apiRequest<SkillCategoryRecord[]>("/api/admin/skill-categories");
      setCategories(data);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load skills.");
    }
  };

  useEffect(() => {
    void loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.skills.some((s) => s.name.toLowerCase().includes(q))
    );
  }, [categories, search]);

  const addCategory = async () => {
    if (!newCat.name.trim()) return;
    const slug =
      newCat.slug.trim() ||
      newCat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    try {
      await apiRequest("/api/admin/skill-categories", {
        method: "POST",
        body: JSON.stringify({ ...newCat, slug, display_order: categories.length }),
      });
      setNewCat({ name: "", slug: "", subtitle: "", icon: "code", accent: "blue" });
      notify("success", "Skill category created.");
      await loadCategories();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to create category.");
    }
  };

  const addSkill = async (categoryId: number) => {
    const name = (skillInputs[categoryId] ?? "").trim();
    if (!name) return;
    try {
      const cat = categories.find((c) => c.id === categoryId);
      await apiRequest("/api/admin/skills", {
        method: "POST",
        body: JSON.stringify({
          category_id: categoryId,
          name,
          display_order: cat?.skills.length ?? 0,
        }),
      });
      setSkillInputs((prev) => ({ ...prev, [categoryId]: "" }));
      notify("success", `Added "${name}".`);
      await loadCategories();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to add skill.");
    }
  };

  const toggleCategory = async (cat: SkillCategoryRecord) => {
    try {
      await apiRequest(`/api/admin/skill-categories/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_visible: !cat.is_visible }),
      });
      await loadCategories();
    } catch {
      notify("error", "Failed to update category.");
    }
  };

  const toggleSkill = async (skill: SkillItem) => {
    try {
      await apiRequest(`/api/admin/skills/${skill.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_visible: !skill.is_visible }),
      });
      await loadCategories();
    } catch {
      notify("error", "Failed to update skill.");
    }
  };

  const moveCategory = async (catId: number, dir: -1 | 1) => {
    const idx = categories.findIndex((c) => c.id === catId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[idx], next[target]] = [next[target], next[idx]];
    setCategories(next);
    await apiRequest("/api/admin/skill-categories/reorder", {
      method: "PUT",
      body: JSON.stringify({ ordered_ids: next.map((c) => c.id) }),
    });
  };

  const moveSkill = async (categoryId: number, skillId: number, dir: -1 | 1) => {
    const cat = categories.find((c) => c.id === categoryId);
    if (!cat) return;
    const idx = cat.skills.findIndex((s) => s.id === skillId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= cat.skills.length) return;
    const nextSkills = [...cat.skills];
    [nextSkills[idx], nextSkills[target]] = [nextSkills[target], nextSkills[idx]];
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, skills: nextSkills } : c))
    );
    try {
      await apiRequest("/api/admin/skills/reorder", {
        method: "PUT",
        body: JSON.stringify({ ordered_ids: nextSkills.map((s) => s.id) }),
      });
    } catch {
      notify("error", "Failed to reorder skills.");
      await loadCategories();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
          Skills &amp; Categories
        </h1>
        <p className="mt-1 text-sm text-[#526071]">
          Reorder categories, reorder skills inside each category, and control public visibility.
        </p>
      </div>

      <AdminCard className="space-y-4">
        <h2 className="font-display text-base font-bold text-[#202C3B]">New Skill Category</h2>
        <div className="grid gap-3 md:grid-cols-4">
          <Field label="Category Name">
            <Input
              placeholder="Deep Learning"
              value={newCat.name}
              onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
            />
          </Field>
          <Field label="Subtitle">
            <Input
              placeholder="Neural architectures & training"
              value={newCat.subtitle}
              onChange={(e) => setNewCat({ ...newCat, subtitle: e.target.value })}
            />
          </Field>
          <Field label="Icon">
            <Select
              value={newCat.icon}
              onChange={(e) => setNewCat({ ...newCat, icon: e.target.value })}
            >
              <option value="code">Code</option>
              <option value="brain">Brain / ML</option>
              <option value="chart">Chart / Data</option>
              <option value="server">Server / API</option>
              <option value="layout">Layout / UI</option>
              <option value="database">Database</option>
              <option value="wrench">Tools</option>
            </Select>
          </Field>
          <Field label="Accent Tint">
            <Select
              value={newCat.accent}
              onChange={(e) => setNewCat({ ...newCat, accent: e.target.value as AccentColor })}
            >
              <option value="blue">Light Blue</option>
              <option value="violet">Muted Lilac</option>
              <option value="cyan">Soft Sage</option>
            </Select>
          </Field>
        </div>
        <div className="flex justify-end">
          <Button onClick={addCategory}>
            <Plus size={14} />
            <span>Create Category</span>
          </Button>
        </div>
      </AdminCard>

      <div className="relative max-w-sm">
        <Search size={14} className="pointer-events-none absolute left-3 top-2.5 text-[#8C99A6]" />
        <Input
          placeholder="Search categories or skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {visibleCategories.length === 0 ? (
        <EmptyState
          title="No skill categories match"
          description="Try another search query or add a new category above."
        />
      ) : (
        <div className="space-y-4">
          {visibleCategories.map((cat) => {
            const realIdx = categories.findIndex((c) => c.id === cat.id);
            return (
              <AdminCard key={cat.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#202C3B]">
                        {cat.name}
                      </h3>
                      <StatusBadge status={cat.is_visible ? "published" : "hidden"} />
                    </div>
                    <p className="text-xs text-[#526071]">{cat.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      disabled={Boolean(search.trim()) || realIdx <= 0}
                      onClick={() => void moveCategory(cat.id, -1)}
                      aria-label={`Move ${cat.name} up`}
                    >
                      <ArrowUp size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={Boolean(search.trim()) || realIdx === categories.length - 1}
                      onClick={() => void moveCategory(cat.id, 1)}
                      aria-label={`Move ${cat.name} down`}
                    >
                      <ArrowDown size={13} />
                    </Button>
                    <Button variant="secondary" onClick={() => void toggleCategory(cat)}>
                      {cat.is_visible ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{cat.is_visible ? "Hide" : "Show"}</span>
                    </Button>
                    <Button variant="danger" onClick={() => setDeleteCat(cat)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill, sIdx) => (
                    <div
                      key={skill.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                        skill.is_visible
                          ? "border-[#E3E0D7] bg-[#F8F7F3] text-[#202C3B]"
                          : "border-[#E3C1C1] bg-[#FBF0F0] text-[#8A2C2C] line-through"
                      }`}
                    >
                      <span className="pr-1">{skill.name}</span>
                      <button
                        type="button"
                        disabled={sIdx === 0}
                        onClick={() => void moveSkill(cat.id, skill.id, -1)}
                        title="Move left"
                        className="text-[#6B7785] hover:text-[#294F78] disabled:opacity-25"
                      >
                        <ArrowLeft size={11} />
                      </button>
                      <button
                        type="button"
                        disabled={sIdx === cat.skills.length - 1}
                        onClick={() => void moveSkill(cat.id, skill.id, 1)}
                        title="Move right"
                        className="text-[#6B7785] hover:text-[#294F78] disabled:opacity-25"
                      >
                        <ArrowRight size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleSkill(skill)}
                        title={skill.is_visible ? "Hide skill" : "Show skill"}
                        className="text-[#6B7785] hover:text-[#202C3B]"
                      >
                        {skill.is_visible ? <Eye size={12} /> : <EyeOff size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteSkill(skill)}
                        title="Delete skill"
                        className="text-[#6B7785] hover:text-[#8A2C2C]"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 border-t border-[#ECEAE3] pt-3">
                  <Input
                    placeholder={`Add skill to ${cat.name}...`}
                    value={skillInputs[cat.id] ?? ""}
                    onChange={(e) =>
                      setSkillInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void addSkill(cat.id);
                      }
                    }}
                  />
                  <Button
                    variant="secondary"
                    onClick={() => void addSkill(cat.id)}
                    className="shrink-0"
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </Button>
                </div>
              </AdminCard>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteCat)}
        title="Delete skill category?"
        message={`Remove "${deleteCat?.name}" and all skills inside it?`}
        onConfirm={async () => {
          if (!deleteCat) return;
          await apiRequest(`/api/admin/skill-categories/${deleteCat.id}`, { method: "DELETE" });
          setDeleteCat(null);
          notify("success", "Category deleted.");
          await loadCategories();
        }}
        onCancel={() => setDeleteCat(null)}
      />

      <ConfirmModal
        open={Boolean(deleteSkill)}
        title="Delete skill?"
        message={`Remove "${deleteSkill?.name}" from this category?`}
        onConfirm={async () => {
          if (!deleteSkill) return;
          await apiRequest(`/api/admin/skills/${deleteSkill.id}`, { method: "DELETE" });
          setDeleteSkill(null);
          notify("success", "Skill deleted.");
          await loadCategories();
        }}
        onCancel={() => setDeleteSkill(null)}
      />
    </div>
  );
}
