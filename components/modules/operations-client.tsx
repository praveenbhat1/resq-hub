"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LifeBuoy, Plus, Trash2, MapPin, Users, HeartPulse, Boxes } from "lucide-react";
import { PageHeader } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, Spinner } from "@/components/ui/misc";
import { OPERATION_STATUSES, humanize } from "@/lib/constants";
import { api } from "@/lib/client";
import { formatDateTime } from "@/lib/utils";

export function OperationsClient({
  initialData, disasters, shelters, role,
}: {
  initialData: any[];
  disasters: { id: string; name: string }[];
  shelters: { id: string; name: string }[];
  role: string;
}) {
  const router = useRouter();
  const canManage = role === "ADMIN" || role === "RESPONDER";
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<any>(null);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "", description: "", status: "PLANNED", teamName: "", teamSize: 4, peopleRescued: 0, disasterId: "", shelterId: "", address: "",
  });
  const [edit, setEdit] = React.useState({ status: "", teamSize: 0, peopleRescued: 0 });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/operations", {
        method: "POST",
        body: JSON.stringify({ ...form, location: { address: form.address, name: form.address } }),
      });
      toast.success("Rescue operation created");
      setOpen(false);
      setForm({ name: "", description: "", status: "PLANNED", teamName: "", teamSize: 4, peopleRescued: 0, disasterId: "", shelterId: "", address: "" });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openEdit(op: any) {
    setEditing(op);
    setEdit({ status: op.status, teamSize: op.teamSize, peopleRescued: op.peopleRescued });
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/api/operations/${editing.id}`, { method: "PATCH", body: JSON.stringify(edit) });
      toast.success("Operation updated");
      setEditing(null);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this operation?")) return;
    try {
      await api(`/api/operations/${id}`, { method: "DELETE" });
      toast.success("Operation deleted");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Rescue Operations"
        description="Coordinate teams and track rescue progress in real time."
        action={canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New operation</Button>}
      />

      {initialData.length === 0 ? (
        <EmptyState icon={LifeBuoy} title="No operations yet" description="Launch a rescue operation to coordinate response." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {initialData.map((op) => (
            <div key={op.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold leading-tight">{op.name}</h3>
                  {op.teamName && <p className="mt-0.5 text-xs font-medium text-primary">{op.teamName}</p>}
                </div>
                <StatusBadge value={op.status} />
              </div>

              {op.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{op.description}</p>}

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-secondary/60 p-3 text-center">
                  <HeartPulse className="mx-auto h-4 w-4 text-success" />
                  <div className="mt-1 text-lg font-bold">{op.peopleRescued}</div>
                  <div className="text-xs text-muted-foreground">Rescued</div>
                </div>
                <div className="rounded-lg bg-secondary/60 p-3 text-center">
                  <Users className="mx-auto h-4 w-4 text-primary" />
                  <div className="mt-1 text-lg font-bold">{op.teamSize}</div>
                  <div className="text-xs text-muted-foreground">Team</div>
                </div>
                <div className="rounded-lg bg-secondary/60 p-3 text-center">
                  <Boxes className="mx-auto h-4 w-4 text-accent" />
                  <div className="mt-1 text-lg font-bold">{op._count.resourceAllocations}</div>
                  <div className="text-xs text-muted-foreground">Resources</div>
                </div>
              </div>

              <div className="mt-4 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {op.location?.address || op.location?.name || "—"}</p>
                {op.leader && <p>Led by {op.leader.name}{op.disaster && ` · ${op.disaster.name}`}</p>}
                {op.startTime && <p>Started {formatDateTime(op.startTime)}</p>}
              </div>

              {canManage && (
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(op)}>Update progress</Button>
                  {role === "ADMIN" && (
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive" onClick={() => remove(op.id)}><Trash2 className="h-4 w-4" /></Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Launch rescue operation"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Create operation"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Operation name">
            <Input required placeholder="e.g. Riverside Rooftop Evacuation" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Team name">
              <Input placeholder="Alpha Rescue Unit" value={form.teamName} onChange={(e) => setForm({ ...form, teamName: e.target.value })} />
            </Field>
            <Field label="Team size">
              <Input type="number" min={0} value={form.teamSize} onChange={(e) => setForm({ ...form, teamSize: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {OPERATION_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
              </Select>
            </Field>
            <Field label="Related disaster">
              <Select value={form.disasterId} onChange={(e) => setForm({ ...form, disasterId: e.target.value })}>
                <option value="">None</option>
                {disasters.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Destination shelter (optional)">
            <Select value={form.shelterId} onChange={(e) => setForm({ ...form, shelterId: e.target.value })}>
              <option value="">None</option>
              {shelters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
          <Field label="Location / area">
            <Input placeholder="Deployment area" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
          <Field label="Description">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
        </form>
      </Modal>

      {/* Update progress */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Update operation progress"
        description={editing?.name}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit} disabled={saving}>{saving ? <Spinner /> : "Save"}</Button>
          </>
        }
      >
        {editing && (
          <form onSubmit={saveEdit} className="space-y-4">
            <Field label="Status">
              <Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                {OPERATION_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="People rescued">
                <Input type="number" min={0} value={edit.peopleRescued} onChange={(e) => setEdit({ ...edit, peopleRescued: Number(e.target.value) })} />
              </Field>
              <Field label="Team size">
                <Input type="number" min={0} value={edit.teamSize} onChange={(e) => setEdit({ ...edit, teamSize: Number(e.target.value) })} />
              </Field>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
