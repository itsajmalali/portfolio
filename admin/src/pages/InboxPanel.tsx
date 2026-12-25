import { useEffect, useState } from "react";
import { Archive, Mail, MailOpen, Search, Trash2 } from "lucide-react";
import { apiRequest } from "../api";
import type { ContactMessageRecord, MessageStatus } from "../types";
import { AdminCard, Button, ConfirmModal, EmptyState, Input, StatusBadge } from "../components/UI";

type NotifyFn = (type: "success" | "error", message: string) => void;
const PAGE_SIZE = 10;

export default function InboxPanel({ notify }: { notify: NotifyFn }) {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [filter, setFilter] = useState<"all" | MessageStatus>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ContactMessageRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageRecord | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    if (search.trim()) params.set("search", search.trim());
    try {
      const list = await apiRequest<ContactMessageRecord[]>(
        `/api/admin/messages${params.toString() ? `?${params.toString()}` : ""}`
      );
      setMessages(list);
      setPage(1);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load inbox.");
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, search]);

  const totalPages = Math.max(1, Math.ceil(messages.length / PAGE_SIZE));
  const paged = messages.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const setStatus = async (msg: ContactMessageRecord, status: MessageStatus) => {
    try {
      const updated = await apiRequest<ContactMessageRecord>(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      if (selected?.id === msg.id) setSelected(updated);
      notify("success", `Message marked as ${status}.`);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Update failed.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiRequest(`/api/admin/messages/${deleteTarget.id}`, { method: "DELETE" });
    if (selected?.id === deleteTarget.id) setSelected(null);
    setDeleteTarget(null);
    notify("success", "Message deleted.");
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
          Contact Inbox
        </h1>
        <p className="mt-1 text-sm text-[#526071]">
          Private messages submitted via your portfolio contact form. Never publicly accessible.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "unread", "read", "archived"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                filter === s
                  ? "border-[#294F78] bg-[#E8EEF5] text-[#294F78]"
                  : "border-[#E3E0D7] bg-white text-[#526071] hover:text-[#202C3B]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-2.5 text-[#8C99A6]" />
          <Input
            placeholder="Search sender, email, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {paged.length === 0 ? (
            <EmptyState
              title="No messages found"
              description="Incoming contact inquiries matching this filter will appear here."
            />
          ) : (
            paged.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => {
                  setSelected(msg);
                  if (msg.status === "unread") void setStatus(msg, "read");
                }}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selected?.id === msg.id
                    ? "border-[#294F78] bg-[#E8EEF5]/65"
                    : "border-[#E3E0D7] bg-white hover:border-[#C5D1DE]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#202C3B]">
                    {msg.sender_name}
                  </span>
                  <StatusBadge status={msg.status} />
                </div>
                <p className="mt-0.5 truncate text-xs font-medium text-[#294F78]">
                  {msg.subject}
                </p>
                <p className="mt-1 truncate text-xs text-[#526071]">{msg.message}</p>
                <p className="mt-2 font-mono text-[10px] text-[#6B7785]">
                  {new Date(msg.created_at).toLocaleString()}
                </p>
              </button>
            ))
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-[#526071]">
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
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <AdminCard className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEAE3] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-[#202C3B]">
                      {selected.subject}
                    </h2>
                    <StatusBadge status={selected.status} />
                  </div>
                  <p className="mt-1.5 text-sm text-[#526071]">
                    From <strong className="text-[#202C3B]">{selected.sender_name}</strong>{" "}
                    <a
                      href={`mailto:${selected.sender_email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                      className="text-[#294F78] hover:underline"
                    >
                      &lt;{selected.sender_email}&gt;
                    </a>
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#6B7785]">
                    Received {new Date(selected.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selected.status === "read" ? (
                    <Button variant="secondary" onClick={() => void setStatus(selected, "unread")}>
                      <Mail size={13} />
                      <span>Unread</span>
                    </Button>
                  ) : (
                    <Button variant="secondary" onClick={() => void setStatus(selected, "read")}>
                      <MailOpen size={13} />
                      <span>Read</span>
                    </Button>
                  )}
                  <Button variant="secondary" onClick={() => void setStatus(selected, "archived")}>
                    <Archive size={13} />
                    <span>Archive</span>
                  </Button>
                  <Button variant="danger" onClick={() => setDeleteTarget(selected)}>
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-[1.75] text-[#202C3B]">
                {selected.message}
              </p>
            </AdminCard>
          ) : (
            <AdminCard className="flex h-64 items-center justify-center text-sm text-[#6B7785]">
              Select a message to read its full contents.
            </AdminCard>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete message?"
        message={`Permanently delete the message from ${deleteTarget?.sender_name}?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
