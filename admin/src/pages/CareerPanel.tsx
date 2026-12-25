import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest } from "../api";
import type { CertificationRecord, EducationRecord, ExperienceRecord } from "../types";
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

export default function CareerPanel({ notify }: { notify: NotifyFn }) {
  const [tab, setTab] = useState<"experience" | "education" | "certifications">("experience");

  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [educations, setEducations] = useState<EducationRecord[]>([]);
  const [certs, setCerts] = useState<CertificationRecord[]>([]);
  const [orderModes, setOrderModes] = useState<Record<string, "auto" | "manual">>({
    experiences: "auto",
    educations: "auto",
    certifications: "auto",
  });
  const [restoring, setRestoring] = useState(false);

  const [expDraft, setExpDraft] = useState<
    (Partial<ExperienceRecord> & { respText: string; techText: string }) | null
  >(null);
  const [eduDraft, setEduDraft] = useState<
    (Partial<EducationRecord> & { courseText: string }) | null
  >(null);
  const [certDraft, setCertDraft] = useState<Partial<CertificationRecord> | null>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const [deleteInfo, setDeleteInfo] = useState<{
    kind: "experience" | "education" | "certification";
    id: number;
    title: string;
  } | null>(null);

  const loadAll = async () => {
    try {
      const [e, ed, c, modes] = await Promise.all([
        apiRequest<ExperienceRecord[]>("/api/admin/experiences"),
        apiRequest<EducationRecord[]>("/api/admin/educations"),
        apiRequest<CertificationRecord[]>("/api/admin/certifications"),
        apiRequest<Record<string, "auto" | "manual">>("/api/admin/ordering-modes"),
      ]);
      setExperiences(e);
      setEducations(ed);
      setCerts(c);
      setOrderModes(modes);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load career data.");
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeDrafts = () => {
    setExpDraft(null);
    setEduDraft(null);
    setCertDraft(null);
    setDirty(false);
  };

  const requestClose = () => {
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    closeDrafts();
  };

  const saveExp = async () => {
    if (!expDraft?.company_name?.trim() || !expDraft?.job_title?.trim()) return;
    const payload = {
      company_name: expDraft.company_name.trim(),
      job_title: expDraft.job_title.trim(),
      employment_type: expDraft.employment_type || "Internship",
      start_date: expDraft.start_date || null,
      end_date: expDraft.is_current ? "Present" : expDraft.end_date || null,
      is_current: Boolean(expDraft.is_current),
      location: expDraft.location || null,
      summary: expDraft.summary || "",
      responsibilities: expDraft.respText.split("\n").map((s) => s.trim()).filter(Boolean),
      technologies: expDraft.techText.split(",").map((s) => s.trim()).filter(Boolean),
      company_logo_url: expDraft.company_logo_url || null,
      publish_status: expDraft.publish_status || "published",
    };
    try {
      if (expDraft.id) {
        await apiRequest(`/api/admin/experiences/${expDraft.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/experiences", {
          method: "POST",
          body: JSON.stringify({ ...payload, display_order: experiences.length }),
        });
      }
      closeDrafts();
      notify("success", "Experience saved & ordered.");
      await loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    }
  };

  const saveEdu = async () => {
    if (!eduDraft?.degree?.trim()) return;
    const payload = {
      institution_name: eduDraft.institution_name || "",
      institution_location: eduDraft.institution_location || null,
      degree: eduDraft.degree.trim(),
      department: eduDraft.department || null,
      study_mode: eduDraft.study_mode || null,
      start_year: eduDraft.start_year || null,
      start_date: eduDraft.start_date || null,
      graduation_year: eduDraft.graduation_year?.trim() || "",
      expected_graduation_date:
        eduDraft.status === "Pursuing" ? eduDraft.expected_graduation_date || null : null,
      actual_completion_date:
        eduDraft.status === "Completed" ? eduDraft.actual_completion_date || null : null,
      grade_or_cgpa: eduDraft.grade_or_cgpa || null,
      status: eduDraft.status || "Pursuing",
      description: eduDraft.description || "",
      relevant_coursework: eduDraft.courseText.split(",").map((s) => s.trim()).filter(Boolean),
      institution_logo_url: eduDraft.institution_logo_url || null,
      publish_status: eduDraft.publish_status || "published",
    };
    try {
      if (eduDraft.id) {
        await apiRequest(`/api/admin/educations/${eduDraft.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/educations", {
          method: "POST",
          body: JSON.stringify({ ...payload, display_order: educations.length }),
        });
      }
      closeDrafts();
      notify("success", "Education saved & ordered.");
      await loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    }
  };

  const saveCert = async () => {
    if (!certDraft?.title?.trim() || !certDraft?.issuing_organization?.trim()) return;
    const payload = {
      title: certDraft.title.trim(),
      issuing_organization: certDraft.issuing_organization.trim(),
      issue_date: certDraft.issue_date || null,
      description: certDraft.description || "",
      certificate_image_url: certDraft.certificate_image_url || null,
      certificate_pdf_url: certDraft.certificate_pdf_url || null,
      verification_url: certDraft.verification_url || null,
      status_label: certDraft.status_label || "Completed",
      publish_status: certDraft.publish_status || "published",
    };
    try {
      if (certDraft.id) {
        await apiRequest(`/api/admin/certifications/${certDraft.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/certifications", {
          method: "POST",
          body: JSON.stringify({ ...payload, display_order: certs.length }),
        });
      }
      closeDrafts();
      notify("success", "Certification saved & ordered.");
      await loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    }
  };

  const duplicateItem = async (kind: "experiences" | "educations" | "certifications", id: number) => {
    try {
      await apiRequest(`/api/admin/${kind}/${id}/duplicate`, { method: "POST" });
      notify("success", "Duplicated as draft.");
      await loadAll();
    } catch {
      notify("error", "Duplicate failed.");
    }
  };

  const reorderEntity = async <T extends { id: number }>(
    kind: "experiences" | "educations" | "certifications",
    items: T[],
    idx: number,
    dir: -1 | 1,
    setter: (next: T[]) => void
  ) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setter(next);
    setOrderModes((prev) => ({ ...prev, [kind]: "manual" }));
    await apiRequest(`/api/admin/${kind}/reorder`, {
      method: "PUT",
      body: JSON.stringify({ ordered_ids: next.map((x) => x.id) }),
    });
  };

  const restoreAuto = async (kind: "experiences" | "educations" | "certifications") => {
    setRestoring(true);
    try {
      await apiRequest(`/api/admin/${kind}/auto-order`, { method: "POST" });
      await loadAll();
      notify("success", "Restored automatic chronological order.");
    } catch {
      notify("error", "Failed to restore automatic ordering.");
    } finally {
      setRestoring(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteInfo) return;
    const endpoint =
      deleteInfo.kind === "experience"
        ? `/api/admin/experiences/${deleteInfo.id}`
        : deleteInfo.kind === "education"
        ? `/api/admin/educations/${deleteInfo.id}`
        : `/api/admin/certifications/${deleteInfo.id}`;
    await apiRequest(endpoint, { method: "DELETE" });
    setDeleteInfo(null);
    notify("success", "Record deleted.");
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
            Career &amp; Certifications
          </h1>
          <p className="mt-1 text-sm text-[#526071]">
            Automatic chronological sorting by dates, with manual overrides persisted to the database.
          </p>
        </div>
        <Button
          onClick={() => {
            closeDrafts();
            if (tab === "experience") {
              setExpDraft({
                company_name: "",
                job_title: "",
                employment_type: "Internship",
                is_current: false,
                summary: "",
                publish_status: "published",
                respText: "",
                techText: "",
              });
            } else if (tab === "education") {
              setEduDraft({
                degree: "",
                graduation_year: "",
                institution_name: "",
                institution_location: "",
                study_mode: "",
                status: "Pursuing",
                publish_status: "published",
                courseText: "",
              });
            } else {
              setCertDraft({
                title: "",
                issuing_organization: "",
                status_label: "Completed",
                publish_status: "published",
              });
            }
          }}
        >
          <Plus size={14} />
          <span>
            Add{" "}
            {tab === "experience"
              ? "Experience"
              : tab === "education"
              ? "Education"
              : "Certification"}
          </span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["experience", "education", "certifications"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium capitalize transition ${
              tab === t
                ? "border-[#294F78] bg-[#E8EEF5] text-[#294F78]"
                : "border-[#E3E0D7] bg-white text-[#526071] hover:text-[#202C3B]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* EXPERIENCE */}
      {tab === "experience" && (
        <div className="space-y-4">
          <OrderingBar
            mode={orderModes.experiences ?? "auto"}
            description={
              (orderModes.experiences ?? "auto") === "auto"
                ? "Chronological: current roles first, then most recent end/start date."
                : "Manual order is active and saved in the database."
            }
            onRestoreAuto={() => void restoreAuto("experiences")}
            restoring={restoring}
          />

          {expDraft && (
            <AdminCard className="space-y-4 border-[#294F78]/35">
              <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-3">
                <h2 className="font-display text-base font-bold text-[#202C3B]">
                  {expDraft.id ? "Edit Experience" : "Add Experience"}
                </h2>
                <button type="button" onClick={requestClose} className="text-[#6B7785] hover:text-[#202C3B]">
                  <X size={16} />
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Company Name">
                  <Input
                    value={expDraft.company_name ?? ""}
                    onChange={(e) => {
                      setExpDraft({ ...expDraft, company_name: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Job Title">
                  <Input
                    value={expDraft.job_title ?? ""}
                    onChange={(e) => {
                      setExpDraft({ ...expDraft, job_title: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Employment Type">
                  <Input
                    value={expDraft.employment_type ?? ""}
                    onChange={(e) => {
                      setExpDraft({ ...expDraft, employment_type: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Location (optional)">
                  <Input
                    value={expDraft.location ?? ""}
                    onChange={(e) => {
                      setExpDraft({ ...expDraft, location: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Start Date" hint="e.g. 2025-06 or Jun 2025">
                  <Input
                    value={expDraft.start_date ?? ""}
                    onChange={(e) => {
                      setExpDraft({ ...expDraft, start_date: e.target.value });
                      setDirty(true);
                    }}
                    placeholder="2025-06"
                  />
                </Field>
                <Field label="End Date" hint="Leave empty if current">
                  <Input
                    disabled={Boolean(expDraft.is_current)}
                    value={expDraft.is_current ? "Present" : expDraft.end_date ?? ""}
                    onChange={(e) => {
                      setExpDraft({ ...expDraft, end_date: e.target.value });
                      setDirty(true);
                    }}
                    placeholder="2025-12"
                  />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#202C3B]">
                <input
                  type="checkbox"
                  checked={Boolean(expDraft.is_current)}
                  onChange={(e) => {
                    setExpDraft({ ...expDraft, is_current: e.target.checked });
                    setDirty(true);
                  }}
                  className="accent-[#294F78]"
                />
                <span>I currently work in this role</span>
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <UploadInput
                  label="Company Logo"
                  value={expDraft.company_logo_url ?? ""}
                  onChange={(url) => {
                    setExpDraft({ ...expDraft, company_logo_url: url });
                    setDirty(true);
                  }}
                  subdir="logos"
                />
                <Field label="Status">
                  <Select
                    value={expDraft.publish_status ?? "published"}
                    onChange={(e) => {
                      setExpDraft({
                        ...expDraft,
                        publish_status: e.target.value as "draft" | "published",
                      });
                      setDirty(true);
                    }}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </Select>
                </Field>
              </div>
              <Field label="Summary">
                <TextArea
                  rows={2}
                  value={expDraft.summary ?? ""}
                  onChange={(e) => {
                    setExpDraft({ ...expDraft, summary: e.target.value });
                    setDirty(true);
                  }}
                />
              </Field>
              <Field label="Responsibilities" hint="One per line">
                <TextArea
                  rows={4}
                  value={expDraft.respText}
                  onChange={(e) => {
                    setExpDraft({ ...expDraft, respText: e.target.value });
                    setDirty(true);
                  }}
                />
              </Field>
              <Field label="Technologies Used" hint="Comma-separated">
                <Input
                  value={expDraft.techText}
                  onChange={(e) => {
                    setExpDraft({ ...expDraft, techText: e.target.value });
                    setDirty(true);
                  }}
                />
              </Field>
              <div className="flex justify-end gap-2 border-t border-[#ECEAE3] pt-4">
                <Button variant="secondary" onClick={requestClose}>Cancel</Button>
                <Button onClick={saveExp}><Save size={14} /><span>Save</span></Button>
              </div>
            </AdminCard>
          )}

          {experiences.length === 0 ? (
            <EmptyState title="No experience entries" description="Add your first internship or role above." />
          ) : (
            experiences.map((exp, idx) => (
              <AdminCard key={exp.id} className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-[#202C3B]">{exp.job_title}</h3>
                    <StatusBadge status={exp.publish_status} />
                    {exp.is_current && <StatusBadge status="current" />}
                  </div>
                  <p className="text-sm font-medium text-[#294F78]">
                    {exp.company_name} · {exp.employment_type}
                    {(exp.start_date || exp.end_date) && (
                      <span className="font-mono text-xs text-[#526071]">
                        {" "}
                        ({exp.start_date || "—"} – {exp.is_current ? "Present" : exp.end_date || "—"})
                      </span>
                    )}
                  </p>
                  <p className="mt-2 max-w-2xl text-xs text-[#526071]">{exp.summary}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    disabled={idx === 0}
                    onClick={() => void reorderEntity("experiences", experiences, idx, -1, setExperiences)}
                  >
                    <ArrowUp size={13} />
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={idx === experiences.length - 1}
                    onClick={() => void reorderEntity("experiences", experiences, idx, 1, setExperiences)}
                  >
                    <ArrowDown size={13} />
                  </Button>
                  <Button variant="secondary" onClick={() => void duplicateItem("experiences", exp.id)} title="Duplicate">
                    <Copy size={13} />
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setExpDraft({
                        ...exp,
                        respText: exp.responsibilities.join("\n"),
                        techText: exp.technologies.join(", "),
                      });
                      setDirty(false);
                    }}
                  >
                    <Pencil size={13} />
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteInfo({ kind: "experience", id: exp.id, title: exp.job_title })}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              </AdminCard>
            ))
          )}
        </div>
      )}

      {/* EDUCATION */}
      {tab === "education" && (
        <div className="space-y-4">
          <OrderingBar
            mode={orderModes.educations ?? "auto"}
            description={
              (orderModes.educations ?? "auto") === "auto"
                ? "Automatic: most recent graduation/start year first."
                : "Manual order is active and saved in the database."
            }
            onRestoreAuto={() => void restoreAuto("educations")}
            restoring={restoring}
          />

          {eduDraft && (
            <AdminCard className="space-y-4 border-[#294F78]/35">
              <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-3">
                <h2 className="font-display text-base font-bold text-[#202C3B]">
                  {eduDraft.id ? "Edit Education" : "Add Education"}
                </h2>
                <button type="button" onClick={requestClose} className="text-[#6B7785] hover:text-[#202C3B]">
                  <X size={16} />
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Degree">
                  <Input
                    value={eduDraft.degree ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, degree: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Institution Name">
                  <Input
                    value={eduDraft.institution_name ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, institution_name: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Department">
                  <Input
                    value={eduDraft.department ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, department: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Institution Location">
                  <Input
                    value={eduDraft.institution_location ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, institution_location: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Study Mode">
                  <Select
                    value={eduDraft.study_mode ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, study_mode: e.target.value });
                      setDirty(true);
                    }}
                  >
                    <option value="">Not specified</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Online">Online</option>
                    <option value="Hybrid">Hybrid</option>
                  </Select>
                </Field>
                <Field label="Start Date">
                  <Input
                    type="date"
                    value={eduDraft.start_date ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, start_date: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                {eduDraft.status === "Pursuing" && (
                  <Field label="Expected Graduation Date">
                    <Input
                      type="date"
                      value={eduDraft.expected_graduation_date ?? ""}
                      onChange={(e) => {
                        setEduDraft({ ...eduDraft, expected_graduation_date: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </Field>
                )}
                {eduDraft.status === "Completed" && (
                  <Field label="Actual Completion Date">
                    <Input
                      type="date"
                      value={eduDraft.actual_completion_date ?? ""}
                      onChange={(e) => {
                        setEduDraft({ ...eduDraft, actual_completion_date: e.target.value });
                        setDirty(true);
                      }}
                    />
                  </Field>
                )}
                <Field label="Education Status">
                  <Select
                    value={eduDraft.status ?? "Pursuing"}
                    onChange={(e) => {
                      setEduDraft({
                        ...eduDraft,
                        status: e.target.value as "Pursuing" | "Completed" | "Discontinued",
                      });
                      setDirty(true);
                    }}
                  >
                    <option value="Pursuing">Pursuing</option>
                    <option value="Completed">Completed</option>
                    <option value="Discontinued">Discontinued</option>
                  </Select>
                </Field>
                <Field label="Grade / CGPA (optional)">
                  <Input
                    value={eduDraft.grade_or_cgpa ?? ""}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, grade_or_cgpa: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <UploadInput
                  label="Institution Logo"
                  value={eduDraft.institution_logo_url ?? ""}
                  onChange={(url) => {
                    setEduDraft({ ...eduDraft, institution_logo_url: url });
                    setDirty(true);
                  }}
                  subdir="logos"
                />
                <Field label="Status">
                  <Select
                    value={eduDraft.publish_status ?? "published"}
                    onChange={(e) => {
                      setEduDraft({
                        ...eduDraft,
                        publish_status: e.target.value as "draft" | "published",
                      });
                      setDirty(true);
                    }}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </Select>
                </Field>
              </div>
              <Field label="Description">
                <TextArea
                  rows={3}
                  value={eduDraft.description ?? ""}
                  onChange={(e) => {
                    setEduDraft({ ...eduDraft, description: e.target.value });
                    setDirty(true);
                  }}
                />
              </Field>
              <Field label="Relevant Coursework" hint="Comma-separated">
                <Input
                  value={eduDraft.courseText}
                  onChange={(e) => {
                    setEduDraft({ ...eduDraft, courseText: e.target.value });
                    setDirty(true);
                  }}
                />
              </Field>
              <div className="flex justify-end gap-2 border-t border-[#ECEAE3] pt-4">
                <Button variant="secondary" onClick={requestClose}>Cancel</Button>
                <Button onClick={saveEdu}><Save size={14} /><span>Save</span></Button>
              </div>
            </AdminCard>
          )}

          {educations.map((edu, idx) => (
            <AdminCard key={edu.id} className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-[#202C3B]">{edu.degree}</h3>
                  <StatusBadge status={edu.publish_status} />
                  <StatusBadge status={edu.status.toLowerCase()} />
                </div>
                <p className="text-sm font-medium text-[#355A3D]">
                  {edu.status === "Pursuing"
                    ? edu.expected_graduation_date
                      ? `Expected ${edu.expected_graduation_date}`
                      : edu.graduation_year
                    : edu.status === "Completed"
                      ? edu.actual_completion_date
                        ? `Completed ${edu.actual_completion_date}`
                        : edu.graduation_year
                      : edu.status}
                </p>
                {edu.institution_name && (
                  <p className="text-xs text-[#526071]">{edu.institution_name}</p>
                )}
                {(edu.institution_location || edu.study_mode) && (
                  <p className="text-xs text-[#526071]">
                    {[edu.institution_location, edu.study_mode].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  disabled={idx === 0}
                  onClick={() => void reorderEntity("educations", educations, idx, -1, setEducations)}
                >
                  <ArrowUp size={13} />
                </Button>
                <Button
                  variant="ghost"
                  disabled={idx === educations.length - 1}
                  onClick={() => void reorderEntity("educations", educations, idx, 1, setEducations)}
                >
                  <ArrowDown size={13} />
                </Button>
                <Button variant="secondary" onClick={() => void duplicateItem("educations", edu.id)}>
                  <Copy size={13} />
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEduDraft({ ...edu, courseText: edu.relevant_coursework.join(", ") });
                    setDirty(false);
                  }}
                >
                  <Pencil size={13} />
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setDeleteInfo({ kind: "education", id: edu.id, title: edu.degree })}
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {/* CERTIFICATIONS */}
      {tab === "certifications" && (
        <div className="space-y-4">
          <OrderingBar
            mode={orderModes.certifications ?? "auto"}
            description={
              (orderModes.certifications ?? "auto") === "auto"
                ? "Automatic: most recently issued certificates appear first."
                : "Manual order is active and saved in the database."
            }
            onRestoreAuto={() => void restoreAuto("certifications")}
            restoring={restoring}
          />

          {certDraft && (
            <AdminCard className="space-y-4 border-[#294F78]/35">
              <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-3">
                <h2 className="font-display text-base font-bold text-[#202C3B]">
                  {certDraft.id ? "Edit Certification" : "Add Certification"}
                </h2>
                <button type="button" onClick={requestClose} className="text-[#6B7785] hover:text-[#202C3B]">
                  <X size={16} />
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Certificate Title">
                  <Input
                    value={certDraft.title ?? ""}
                    onChange={(e) => {
                      setCertDraft({ ...certDraft, title: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Issuing Organization">
                  <Input
                    value={certDraft.issuing_organization ?? ""}
                    onChange={(e) => {
                      setCertDraft({ ...certDraft, issuing_organization: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Issue Date (optional)">
                  <Input
                    type="date"
                    value={certDraft.issue_date ?? ""}
                    onChange={(e) => {
                      setCertDraft({ ...certDraft, issue_date: e.target.value || null });
                      setDirty(true);
                    }}
                  />
                </Field>
                <Field label="Verification URL (optional)">
                  <Input
                    value={certDraft.verification_url ?? ""}
                    onChange={(e) => {
                      setCertDraft({ ...certDraft, verification_url: e.target.value });
                      setDirty(true);
                    }}
                  />
                </Field>
                <UploadInput
                  label="Certificate Image"
                  value={certDraft.certificate_image_url ?? ""}
                  onChange={(url) => {
                    setCertDraft({ ...certDraft, certificate_image_url: url });
                    setDirty(true);
                  }}
                  subdir="certificates"
                />
                <UploadInput
                  label="Certificate PDF"
                  kind="pdf"
                  value={certDraft.certificate_pdf_url ?? ""}
                  onChange={(url) => {
                    setCertDraft({ ...certDraft, certificate_pdf_url: url });
                    setDirty(true);
                  }}
                  subdir="certificates"
                />
                <Field label="Status">
                  <Select
                    value={certDraft.publish_status ?? "published"}
                    onChange={(e) => {
                      setCertDraft({
                        ...certDraft,
                        publish_status: e.target.value as "draft" | "published",
                      });
                      setDirty(true);
                    }}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </Select>
                </Field>
              </div>
              <Field label="Description">
                <TextArea
                  rows={2}
                  value={certDraft.description ?? ""}
                  onChange={(e) => {
                    setCertDraft({ ...certDraft, description: e.target.value });
                    setDirty(true);
                  }}
                />
              </Field>
              <div className="flex justify-end gap-2 border-t border-[#ECEAE3] pt-4">
                <Button variant="secondary" onClick={requestClose}>Cancel</Button>
                <Button onClick={saveCert}><Save size={14} /><span>Save</span></Button>
              </div>
            </AdminCard>
          )}

          {certs.map((cert, idx) => (
            <AdminCard key={cert.id} className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-[#202C3B]">{cert.title}</h3>
                  <StatusBadge status={cert.publish_status} />
                </div>
                <p className="text-sm font-medium text-[#64486A]">
                  {cert.issuing_organization}
                  {cert.issue_date && (
                    <span className="font-mono text-xs text-[#526071]"> · {cert.issue_date}</span>
                  )}
                </p>
                {cert.description && (
                  <p className="mt-1 max-w-2xl text-xs text-[#526071]">{cert.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {cert.verification_url && (
                  <a
                    href={cert.verification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-lg border border-[#D4D0C5] bg-white px-2.5 py-2 text-xs text-[#294F78] hover:border-[#294F78]/45"
                    title="Open verification URL"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
                <Button
                  variant="ghost"
                  disabled={idx === 0}
                  onClick={() => void reorderEntity("certifications", certs, idx, -1, setCerts)}
                >
                  <ArrowUp size={13} />
                </Button>
                <Button
                  variant="ghost"
                  disabled={idx === certs.length - 1}
                  onClick={() => void reorderEntity("certifications", certs, idx, 1, setCerts)}
                >
                  <ArrowDown size={13} />
                </Button>
                <Button variant="secondary" onClick={() => void duplicateItem("certifications", cert.id)}>
                  <Copy size={13} />
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setCertDraft({ ...cert });
                    setDirty(false);
                  }}
                >
                  <Pencil size={13} />
                </Button>
                <Button
                  variant="danger"
                  onClick={() =>
                    setDeleteInfo({ kind: "certification", id: cert.id, title: cert.title })
                  }
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteInfo)}
        title={`Delete ${deleteInfo?.kind ?? "item"}?`}
        message={`Permanently delete "${deleteInfo?.title}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteInfo(null)}
      />

      <ConfirmModal
        open={confirmDiscard}
        title="Discard unsaved changes?"
        message="You have unsaved changes in this editor. Closing now will discard them."
        confirmLabel="Discard Changes"
        onConfirm={() => {
          setConfirmDiscard(false);
          closeDrafts();
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </div>
  );
}
