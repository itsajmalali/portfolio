import { AlertTriangle, Loader2, RotateCcw, Upload, X } from "lucide-react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useRef, useState } from "react";
import { uploadAsset } from "../api";

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#E3E0D7] bg-white p-5 shadow-[0_1px_2px_rgba(32,44,59,0.04),0_8px_24px_-16px_rgba(32,44,59,0.08)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "border-[#CBD8CB] bg-[#E9EFE9] text-[#2E4D36]",
    active: "border-[#CFDCEB] bg-[#E8EEF5] text-[#294F78]",
    current: "border-[#CBD8CB] bg-[#E9EFE9] text-[#2E4D36]",
    draft: "border-[#E6D5B8] bg-[#FBF6EC] text-[#7A5117]",
    unread: "border-[#CFDCEB] bg-[#E8EEF5] text-[#294F78]",
    read: "border-[#DFDDD4] bg-[#F2F0EA] text-[#526071]",
    archived: "border-[#E3E0D7] bg-[#F8F7F3] text-[#6B7785]",
    hidden: "border-[#E3C1C1] bg-[#FBF0F0] text-[#7D2B2B]",
    featured: "border-[#E0D1E2] bg-[#F2EAF2] text-[#64486A]",
    auto: "border-[#CBD8CB] bg-[#E9EFE9] text-[#2E4D36]",
    manual: "border-[#E6D5B8] bg-[#FBF6EC] text-[#7A5117]",
  };
  const cls =
    styles[status.toLowerCase()] ?? "border-[#E3E0D7] bg-[#F8F7F3] text-[#526071]";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${cls}`}
    >
      {status}
    </span>
  );
}

export function Button({
  variant = "primary",
  loading = false,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
}) {
  const variants = {
    primary: "bg-[#294F78] text-white hover:bg-[#1F3E60] shadow-sm",
    secondary:
      "border border-[#D4D0C5] bg-white text-[#202C3B] hover:border-[#294F78]/45 hover:bg-[#F8F7F3]",
    danger:
      "border border-[#E3C1C1] bg-[#FBF0F0] text-[#8A2C2C] hover:bg-[#F5E0E0]",
    ghost: "text-[#526071] hover:bg-[#F2F0EA] hover:text-[#202C3B]",
  };
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${className}`}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#202C3B]">{label}</span>
        {hint && <span className="text-[11px] text-[#6B7785]">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-[#D4D0C5] bg-white px-3.5 py-2 text-sm text-[#202C3B] placeholder-[#8C99A6] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15 ${className}`}
    />
  );
}

export function TextArea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-lg border border-[#D4D0C5] bg-white px-3.5 py-2 text-sm text-[#202C3B] placeholder-[#8C99A6] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15 ${className}`}
    />
  );
}

export function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-[#D4D0C5] bg-white px-3.5 py-2 text-sm text-[#202C3B] transition focus:border-[#294F78] focus:outline-none focus:ring-2 focus:ring-[#294F78]/15 ${className}`}
    >
      {children}
    </select>
  );
}

export function OrderingBar({
  mode,
  description,
  onRestoreAuto,
  restoring = false,
}: {
  mode: "auto" | "manual";
  description: string;
  onRestoreAuto: () => void;
  restoring?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E0D7] bg-[#F2F0EA]/70 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#526071]">
        <StatusBadge status={mode} />
        <span>{description}</span>
      </div>
      {mode === "manual" && (
        <Button variant="secondary" loading={restoring} onClick={onRestoreAuto}>
          <RotateCcw size={13} />
          <span>Restore Automatic Order</span>
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D4D0C5] bg-[#F8F7F3] px-6 py-12 text-center">
      <p className="font-display text-base font-bold text-[#202C3B]">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#526071]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function UploadInput({
  label,
  value,
  onChange,
  kind = "image",
  subdir = "images",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  kind?: "image" | "pdf";
  subdir?: "images" | "projects" | "logos" | "certificates" | "resumes";
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadAsset(file, kind, subdir);
      onChange(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <Field label={label}>
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder ?? (kind === "pdf" ? "/uploads/..." : "https://... or /uploads/...")
          }
        />
        <input
          ref={inputRef}
          type="file"
          accept={
            kind === "pdf"
              ? "application/pdf,.pdf"
              : "image/jpeg,image/png,image/webp,image/gif"
          }
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <Button
          type="button"
          variant="secondary"
          loading={uploading}
          onClick={() => inputRef.current?.click()}
          className="shrink-0"
        >
          <Upload size={14} />
          <span>Upload</span>
        </Button>
      </div>
      {error && <p className="text-xs text-[#8A2C2C]">{error}</p>}
      {kind === "image" && value && (
        <img
          src={value}
          alt={label}
          className="mt-2 h-16 w-24 rounded-lg border border-[#E3E0D7] bg-[#F8F7F3] object-cover"
        />
      )}
    </Field>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  loading = false,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#202C3B]/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-[#E3E0D7] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3C1C1] bg-[#FBF0F0] text-[#8A2C2C]">
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-base font-bold text-[#202C3B]">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#526071]">{message}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="text-[#6B7785] hover:text-[#202C3B]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { type: "success" | "error"; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-[90] flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
        toast.type === "success"
          ? "border-[#BFD2C0] bg-[#E9EFE9] text-[#2B4B32]"
          : "border-[#E3C1C1] bg-[#FBF0F0] text-[#7D2B2B]"
      }`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="opacity-70 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}
