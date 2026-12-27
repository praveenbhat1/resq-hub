"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Activity, Plus, Trash2, MapPin, Siren, LifeBuoy, Radio } from "lucide-react";
import { PageHeader } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, Spinner } from "@/components/ui/misc";
import { DISASTER_TYPES, DISASTER_STATUSES, humanize } from "@/lib/constants";
import { api } from "@/lib/client";
import { formatDate } from "@/lib/utils";

export function DisastersClient({ initialData, role }: { initialData: any[]; role: string }) {
  const router = useRouter();
  const canManage = role === "ADMIN" || role === "RESPONDER";
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "", type: "FLOOD", status: "ACTIVE", severity: 5, description: "", address: "",
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/disasters", {
        method: "POST",
        body: JSON.stringify({ ...form, location: { address: form.address, name: form.address } }),
      });
      toast.success("Disaster event created");
      setOpen(false);
      setForm({ name: "", type: "FLOOD", status: "ACTIVE", severity: 5, description: "", address: "" });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await api(`/api/disasters/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(`Marked as ${humanize(status)}`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this disaster event?")) return;
    try {
      await api(`/api/disasters/${id}`, { method: "DELETE" });
      toast.success("Disaster deleted");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Disaster Tracking"
        description="Monitor active, escalating and resolved disaster events."
        action={canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New disaster</Button>}
      />

      {initialData.length === 0 ? (
        <EmptyState icon={Activity} title="No disasters tracked" description="Create a disaster event to begin coordination." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {initialData.map((d) => (
            <div key={d.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wide text-primary">{humanize(d.type)}</span>
                  <h3 className="mt-1 font-semibold leading-tight">{d.name}</h3>
                </div>
                <StatusBadge value={d.status} />
              </div>

              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{d.description || "No description provided."}</p>

              <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" /> {d.location?.address || d.location?.name || "—"} · {formatDate(d.startDate)}
              </p>

              {/* Severity meter */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Severity</span>
                  <span className="font-semibold">{d.severity}/10</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${d.severity * 10}%`,
                      background: d.severity >= 8 ? "hsl(var(--destructive))" : d.severity >= 5 ? "hsl(var(--warning))" : "hsl(var(--success))",
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
                <div><div className="flex items-center justify-center gap-1 text-sm font-semibold"><Siren className="h-3.5 w-3.5 text-muted-foreground" />{d._count.incidentReports}</div><div className="text-xs text-muted-foreground">Incidents</div></div>
                <div><div className="flex items-center justify-center gap-1 text-sm font-semibold"><LifeBuoy className="h-3.5 w-3.5 text-muted-foreground" />{d._count.rescueOperations}</div><div className="text-xs text-muted-foreground">Ops</div></div>
                <div><div className="flex items-center justify-center gap-1 text-sm font-semibold"><Radio className="h-3.5 w-3.5 text-muted-foreground" />{d._count.alerts}</div><div className="text-xs text-muted-foreground">Alerts</div></div>
              </div>

              {canManage && (
                <div className="mt-4 flex items-center gap-2">
                  <Select className="h-9 flex-1 text-xs" value={d.status} onChange={(e) => updateStatus(d.id, e.target.value)}>
                    {DISASTER_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
                  </Select>
                  {role === "ADMIN" && (
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive" onClick={() => remove(d.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Declare a disaster event"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Create event"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Event name">
            <Input required placeholder="e.g. Netravati River Flooding" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {DISASTER_TYPES.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {DISASTER_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
              </Select>
            </Field>
          </div>
          <Field label={`Severity: ${form.severity}/10`}>
            <input type="range" min={1} max={10} value={form.severity} onChange={(e) => setForm({ ...form, severity: Number(e.target.value) })} className="w-full accent-[hsl(var(--primary))]" />
          </Field>
          <Field label="Location / address">
            <Input placeholder="Affected area" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
          <Field label="Description">
            <Textarea placeholder="Situation summary" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
