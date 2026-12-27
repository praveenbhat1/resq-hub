"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Radio, Plus, Trash2, Bell, BellOff, Megaphone } from "lucide-react";
import { PageHeader } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { EmptyState, Spinner } from "@/components/ui/misc";
import { ALERT_TYPES, ALERT_PRIORITIES, ALERT_TARGETS, humanize } from "@/lib/constants";
import { api } from "@/lib/client";
import { timeAgo } from "@/lib/utils";

export function AlertsClient({
  initialData, disasters, role,
}: {
  initialData: any[];
  disasters: { id: string; name: string }[];
  role: string;
}) {
  const router = useRouter();
  const canManage = role === "ADMIN" || role === "RESPONDER";
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    title: "", message: "", type: "EMERGENCY_BROADCAST", priority: "HIGH", target: "ALL", disasterId: "",
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/alerts", { method: "POST", body: JSON.stringify(form) });
      toast.success("Alert broadcast sent");
      setOpen(false);
      setForm({ title: "", message: "", type: "EMERGENCY_BROADCAST", priority: "HIGH", target: "ALL", disasterId: "" });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(id: string, isActive: boolean) {
    try {
      await api(`/api/alerts/${id}`, { method: "PATCH", body: JSON.stringify({ isActive: !isActive }) });
      toast.success(isActive ? "Alert deactivated" : "Alert reactivated");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this alert?")) return;
    try {
      await api(`/api/alerts/${id}`, { method: "DELETE" });
      toast.success("Alert deleted");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  const active = initialData.filter((a) => a.isActive);
  const inactive = initialData.filter((a) => !a.isActive);

  const AlertRow = ({ a }: { a: any }) => (
    <div className={`rounded-2xl border p-5 ${a.isActive ? "border-border bg-card" : "border-border bg-secondary/40 opacity-75"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.priority === "URGENT" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold leading-tight">{a.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{a.message}</p>
          </div>
        </div>
        <StatusBadge value={a.priority} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Badge intent="info">{humanize(a.type)}</Badge>
        <Badge intent="muted">To: {humanize(a.target)}</Badge>
        {a.disaster && <Badge intent="muted">{a.disaster.name}</Badge>}
        <span className="ml-auto text-xs text-muted-foreground">{a.createdBy?.name} · {timeAgo(a.createdAt)}</span>
        {canManage && (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggle(a.id, a.isActive)} title={a.isActive ? "Deactivate" : "Reactivate"}>
              {a.isActive ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            </Button>
            {role === "ADMIN" && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => remove(a.id)}><Trash2 className="h-4 w-4" /></Button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Alerts & Broadcasts"
        description={canManage ? "Broadcast emergency alerts to citizens and responders." : "Live emergency alerts for your area."}
        action={canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New broadcast</Button>}
      />

      {initialData.length === 0 ? (
        <EmptyState icon={Radio} title="No alerts" description="There are no active alerts right now." />
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-destructive" /><span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" /></span>
                Active ({active.length})
              </h2>
              {active.map((a) => <AlertRow key={a.id} a={a} />)}
            </div>
          )}
          {inactive.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground">Past alerts ({inactive.length})</h2>
              {inactive.map((a) => <AlertRow key={a.id} a={a} />)}
            </div>
          )}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Broadcast an alert"
        description="This will be pushed to the selected audience immediately."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Broadcast"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Title">
            <Input required placeholder="e.g. Immediate Evacuation — Riverside" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Message">
            <Textarea required placeholder="Clear, actionable instructions..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {ALERT_TYPES.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {ALERT_PRIORITIES.map((p) => <option key={p} value={p}>{humanize(p)}</option>)}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Audience">
              <Select value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}>
                {ALERT_TARGETS.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
              </Select>
            </Field>
            <Field label="Related disaster">
              <Select value={form.disasterId} onChange={(e) => setForm({ ...form, disasterId: e.target.value })}>
                <option value="">None</option>
                {disasters.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </Field>
          </div>
        </form>
      </Modal>
    </div>
  );
}
