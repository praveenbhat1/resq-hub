"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MessageSquare, Plus, Star, Trash2, Reply } from "lucide-react";
import { PageHeader } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Avatar, EmptyState, Spinner } from "@/components/ui/misc";
import { FEEDBACK_CATEGORIES, FEEDBACK_STATUSES, humanize } from "@/lib/constants";
import { api } from "@/lib/client";
import { timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={cn("transition-transform", onChange && "hover:scale-110")}
        >
          <Star className={cn("h-5 w-5", n <= value ? "fill-warning text-warning" : "text-muted-foreground/40")} />
        </button>
      ))}
    </div>
  );
}

export function FeedbackClient({ initialData, role }: { initialData: any[]; role: string }) {
  const router = useRouter();
  const isStaff = role === "ADMIN" || role === "RESPONDER";
  const [open, setOpen] = React.useState(false);
  const [replyTo, setReplyTo] = React.useState<any>(null);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({ subject: "", message: "", category: "SUGGESTION", rating: 5 });
  const [reply, setReply] = React.useState({ status: "REVIEWED", response: "" });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/feedback", { method: "POST", body: JSON.stringify(form) });
      toast.success("Thank you — your feedback has been submitted.");
      setOpen(false);
      setForm({ subject: "", message: "", category: "SUGGESTION", rating: 5 });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openReply(f: any) {
    setReplyTo(f);
    setReply({ status: f.status === "PENDING" ? "REVIEWED" : f.status, response: f.response || "" });
  }

  async function saveReply(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/api/feedback/${replyTo.id}`, { method: "PATCH", body: JSON.stringify(reply) });
      toast.success("Feedback updated");
      setReplyTo(null);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this feedback?")) return;
    try {
      await api(`/api/feedback/${id}`, { method: "DELETE" });
      toast.success("Feedback deleted");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Feedback & Grievances"
        description={isStaff ? "Review and resolve citizen feedback." : "Share complaints, suggestions or praise."}
        action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Submit feedback</Button>}
      />

      {initialData.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No feedback yet" description="Feedback you submit will appear here." action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Submit feedback</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {initialData.map((f) => (
            <div key={f.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  {isStaff && <Avatar name={f.user.name} className="h-8 w-8" />}
                  <div>
                    <h3 className="font-semibold leading-tight">{f.subject}</h3>
                    {isStaff && <p className="text-xs text-muted-foreground">{f.user.name}</p>}
                  </div>
                </div>
                <StatusBadge value={f.status} />
              </div>

              <p className="mt-3 text-sm text-muted-foreground">{f.message}</p>

              <div className="mt-3 flex items-center gap-3">
                <Badge intent="info">{humanize(f.category)}</Badge>
                {f.rating && <Stars value={f.rating} />}
                <span className="ml-auto text-xs text-muted-foreground">{timeAgo(f.createdAt)}</span>
              </div>

              {f.response && (
                <div className="mt-3 rounded-lg border-l-2 border-primary bg-secondary/50 p-3">
                  <p className="text-xs font-semibold text-primary">Official response</p>
                  <p className="mt-1 text-sm text-muted-foreground">{f.response}</p>
                </div>
              )}

              {isStaff && (
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openReply(f)}><Reply className="h-3.5 w-3.5" /> Respond</Button>
                  {role === "ADMIN" && (
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive" onClick={() => remove(f.id)}><Trash2 className="h-4 w-4" /></Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Submit */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Submit feedback"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Submit"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Subject">
            <Input required placeholder="Brief summary" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </Field>
          <Field label="Message">
            <Textarea required placeholder="Tell us more..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Category">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {FEEDBACK_CATEGORIES.map((c) => <option key={c} value={c}>{humanize(c)}</option>)}
              </Select>
            </Field>
            <Field label="Rating">
              <div className="flex h-10 items-center"><Stars value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} /></div>
            </Field>
          </div>
        </form>
      </Modal>

      {/* Respond */}
      <Modal
        open={!!replyTo}
        onClose={() => setReplyTo(null)}
        title="Respond to feedback"
        description={replyTo?.subject}
        footer={
          <>
            <Button variant="outline" onClick={() => setReplyTo(null)}>Cancel</Button>
            <Button onClick={saveReply} disabled={saving}>{saving ? <Spinner /> : "Save response"}</Button>
          </>
        }
      >
        {replyTo && (
          <form onSubmit={saveReply} className="space-y-4">
            <div className="rounded-lg bg-secondary/50 p-3 text-sm text-muted-foreground">{replyTo.message}</div>
            <Field label="Status">
              <Select value={reply.status} onChange={(e) => setReply({ ...reply, status: e.target.value })}>
                {FEEDBACK_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
              </Select>
            </Field>
            <Field label="Official response">
              <Textarea placeholder="Write a response to the citizen..." value={reply.response} onChange={(e) => setReply({ ...reply, response: e.target.value })} />
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
