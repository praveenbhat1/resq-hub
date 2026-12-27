"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Home, Plus, Trash2, MapPin, Users, Minus, Phone } from "lucide-react";
import { PageHeader } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { Progress, EmptyState, Spinner } from "@/components/ui/misc";
import { SHELTER_STATUSES, humanize } from "@/lib/constants";
import { api } from "@/lib/client";

export function SheltersClient({ initialData, role }: { initialData: any[]; role: string }) {
  const router = useRouter();
  const canManage = role === "ADMIN" || role === "RESPONDER";
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "", capacity: 100, currentOccupancy: 0, facilities: "", contactInfo: "", address: "",
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/shelters", {
        method: "POST",
        body: JSON.stringify({ ...form, location: { address: form.address, name: form.address } }),
      });
      toast.success("Shelter added");
      setOpen(false);
      setForm({ name: "", capacity: 100, currentOccupancy: 0, facilities: "", contactInfo: "", address: "" });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function adjust(id: string, occ: number, cap: number, delta: number) {
    const next = Math.max(0, Math.min(cap, occ + delta));
    try {
      await api(`/api/shelters/${id}`, { method: "PATCH", body: JSON.stringify({ currentOccupancy: next }) });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function setStatus(id: string, status: string) {
    try {
      await api(`/api/shelters/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Remove this shelter?")) return;
    try {
      await api(`/api/shelters/${id}`, { method: "DELETE" });
      toast.success("Shelter removed");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  const totalCap = initialData.reduce((a, s) => a + s.capacity, 0);
  const totalOcc = initialData.reduce((a, s) => a + s.currentOccupancy, 0);

  return (
    <div>
      <PageHeader
        title="Shelter Management"
        description={`${initialData.length} shelters · ${totalOcc.toLocaleString()} of ${totalCap.toLocaleString()} spaces occupied.`}
        action={canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add shelter</Button>}
      />

      {initialData.length === 0 ? (
        <EmptyState icon={Home} title="No shelters registered" description="Add a relief shelter to begin tracking occupancy." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {initialData.map((s) => {
            const pct = s.capacity ? Math.round((s.currentOccupancy / s.capacity) * 100) : 0;
            return (
              <div key={s.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold leading-tight">{s.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {s.location?.address || s.location?.name || "—"}
                    </p>
                  </div>
                  <StatusBadge value={s.status} />
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><Users className="h-4 w-4" /> Occupancy</span>
                    <span className="font-semibold">{s.currentOccupancy} / {s.capacity}</span>
                  </div>
                  <Progress value={pct} intent={pct >= 100 ? "destructive" : pct > 80 ? "warning" : "success"} />
                  <p className="mt-1 text-right text-xs text-muted-foreground">{pct}% full</p>
                </div>

                {s.facilities && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {String(s.facilities).split(",").map((f: string) => f.trim()).filter(Boolean).map((f: string) => (
                      <span key={f} className="rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{f}</span>
                    ))}
                  </div>
                )}

                {s.contactInfo && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Phone className="h-3 w-3" /> {s.contactInfo}
                  </p>
                )}

                {canManage && (
                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                    <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => adjust(s.id, s.currentOccupancy, s.capacity, -5)}><Minus className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => adjust(s.id, s.currentOccupancy, s.capacity, 5)}><Plus className="h-4 w-4" /></Button>
                    <Select className="h-9 flex-1 text-xs" value={s.status} onChange={(e) => setStatus(s.id, e.target.value)}>
                      {SHELTER_STATUSES.map((st) => <option key={st} value={st}>{humanize(st)}</option>)}
                    </Select>
                    {role === "ADMIN" && (
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive" onClick={() => remove(s.id)}><Trash2 className="h-4 w-4" /></Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a relief shelter"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Add shelter"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Shelter name">
            <Input required placeholder="e.g. Central Community Shelter" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Capacity">
              <Input type="number" min={1} required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
            </Field>
            <Field label="Current occupancy">
              <Input type="number" min={0} value={form.currentOccupancy} onChange={(e) => setForm({ ...form, currentOccupancy: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Facilities" hint="Comma-separated, e.g. Food, Beds, Medical, Water">
            <Input placeholder="Food, Beds, Medical" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} />
          </Field>
          <Field label="Contact info">
            <Input placeholder="Warden: +91 98450 00000" value={form.contactInfo} onChange={(e) => setForm({ ...form, contactInfo: e.target.value })} />
          </Field>
          <Field label="Location / address">
            <Input placeholder="Shelter address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
