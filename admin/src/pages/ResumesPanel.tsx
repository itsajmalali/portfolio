import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, Eye, FileText, Trash2, Upload, X } from "lucide-react";
import { apiRequest } from "../api";
import type { ResumeVersion } from "../types";
import {
  AdminCard,
  Button,
  ConfirmModal,
  EmptyState,
  Field,
  Input,
  StatusBadge,
} from "../components/UI";

type NotifyFn = (type: "success" | "error", message: string) => void;

export default function ResumesPanel({ notify }: { notify: NotifyFn }) {
  const [resumes, setResumes] = useState<ResumeVersion[]>([]);
  const [label, setLabel] = useState("");
  const [notes, setNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [previewResume, setPreviewResume] = useState<ResumeVersion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeVersion | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    try {
      const list = await apiRequest<ResumeVersion[]>("/api/admin/resumes");
      setResumes(list);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load resumes.");
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("version_label", label.trim() || file.name.replace(/\.pdf$/i, ""));
      form.append("notes", notes.trim());
      form.append("set_active", "true");
      await apiRequest<ResumeVersion>("/api/admin/resumes", {
        method: "POST",
        body: form,
      });
      setLabel("");
      setNotes("");
      notify("success", "New resume uploaded and set as active.");
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Resume upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const activate = async (id: number) => {
    try {
      await apiRequest(`/api/admin/resumes/${id}/activate`, { method: "POST" });
      notify("success", "Active resume updated across the public portfolio.");
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Activation failed.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/resumes/${deleteTarget.id}`, { method: "DELETE" });
      notify("success", "Resume version deleted.");
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
          Resume Manager
        </h1>
        <p className="mt-1 text-sm text-[#526071]">
          Upload PDF versions, preview them inline, and select which version visitors download.
        </p>
      </div>

      <AdminCard className="space-y-4">
        <h2 className="font-display text-base font-bold text-[#202C3B]">
          Upload New Resume PDF
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Version Label">
            <Input
              placeholder="e.g. AI/ML Internship Resume — Dec 2026"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </Field>
          <Field label="Notes (optional)">
            <Input
              placeholder="Added StockSense AI evaluation metrics"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
          />
          <Button onClick={() => fileRef.current?.click()} loading={uploading}>
            <Upload size={14} />
            <span>Upload &amp; Set Active PDF</span>
          </Button>
          <span className="text-xs text-[#6B7785]">Validated PDF only (max 10 MB)</span>
        </div>
      </AdminCard>

      {resumes.length === 0 ? (
        <EmptyState
          title="No resume versions uploaded"
          description="Upload a PDF resume above to enable downloads across the public portfolio."
        />
      ) : (
        <div className="space-y-3">
          {resumes.map((res) => (
            <AdminCard
              key={res.id}
              className={`flex flex-wrap items-center justify-between gap-4 ${
                res.is_active ? "border-[#294F78]/40 bg-[#FBFDFE]" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#CFDCEB] bg-[#E8EEF5] text-[#294F78]">
                  <FileText size={19} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[#202C3B]">{res.version_label}</p>
                    {res.is_active && <StatusBadge status="active" />}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[#526071]">
                    {res.file_name} · {(res.file_size_bytes / 1024).toFixed(1)} KB ·{" "}
                    {new Date(res.created_at).toLocaleDateString()}
                  </p>
                  {res.notes && <p className="mt-1 text-xs text-[#6B7785]">{res.notes}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {!res.is_active && (
                  <Button variant="secondary" onClick={() => void activate(res.id)}>
                    <CheckCircle2 size={13} />
                    <span>Set Active</span>
                  </Button>
                )}
                <Button variant="secondary" onClick={() => setPreviewResume(res)}>
                  <Eye size={13} />
                  <span>Preview</span>
                </Button>
                <a
                  href={`/api/admin/resumes/${res.id}/preview`}
                  download={res.file_name}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D0C5] bg-white px-3 py-2 text-xs font-medium text-[#202C3B] hover:border-[#294F78]/45"
                >
                  <Download size={13} />
                  <span>Download</span>
                </a>
                <Button variant="danger" onClick={() => setDeleteTarget(res)}>
                  <Trash2 size={13} />
                </Button>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {previewResume && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#202C3B]/45 p-4 backdrop-blur-sm">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E3E0D7] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E3E0D7] px-5 py-3">
              <p className="font-semibold text-[#202C3B]">{previewResume.version_label}</p>
              <button
                type="button"
                onClick={() => setPreviewResume(null)}
                aria-label="Close preview"
                className="text-[#526071] hover:text-[#202C3B]"
              >
                <X size={18} />
              </button>
            </div>
            <iframe
              src={`/api/admin/resumes/${previewResume.id}/preview`}
              title={previewResume.version_label}
              className="h-full w-full bg-[#F8F7F3]"
            />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete resume version?"
        message={`Delete "${deleteTarget?.version_label}" permanently from storage?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
