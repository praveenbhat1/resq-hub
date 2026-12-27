"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Boxes, Plus, Trash2, Send, AlertTriangle, MapPin } from "lucide-react";
import { PageHeader, StatCard } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Progress, EmptyState, Spinner } from "@/components/ui/misc";
import { RESOURCE_TYPES, humanize } from "@/lib/constants";
import { api } from "@/lib/client";

export function ResourcesClient({
  initialData, operations, role,
}: {
  initialData: any[];
  operations: { id: string; name: string }[];
  role: string;
}) {
  const router = useRouter();
  const canManage = role === "ADMIN" || role === "RESPONDER";
  const [addOpen, setAddOpen] = React.useState(false);
  const [allocFor, setAllocFor] = React.useState<any>(null);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "", type: "FOOD", quantity: 100, unit: "units", threshold: 20, description: "", address: "North Relief Warehouse",
  });
  const [alloc, setAlloc] = React.useState({ quantity: 1, rescueOperationId: "", notes: "" });

  const lowStock = initialData.filter((r) => r.quantity <= r.threshold).length;
  const totalItems = initialData.length;
  const outOfStock = initialData.filter((r) => r.quantity === 0).length;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/resources", {
        method: "POST",
        body: JSON.stringify({ ...form, location: { address: form.address, name: form.address } }),
      });
      toast.success("Resource added to inventory");
      setAddOpen(false);
      setForm({ name: "", type: "FOOD", quantity: 100, unit: "units", threshold: 20, description: "", address: "North Relief Warehouse" });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function allocate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/resources/allocate", {
        method: "POST",
        body: JSON.stringify({
          resourceId: allocFor.id,
          quantity: alloc.quantity,
          rescueOperationId: alloc.rescueOperationId || null,
          notes: alloc.notes,
        }),
      });
      toast.success(`Allocated ${alloc.quantity} ${allocFor.unit} of ${allocFor.name}`);
      setAllocFor(null);
      setAlloc({ quantity: 1, rescueOperationId: "", notes: "" });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this resource?")) return;
    try {
      await api(`/api/resources/${id}`, { method: "DELETE" });
      toast.success("Resource deleted");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Resource Management"
        description="Track and allocate critical supplies across the operation."
        action={canManage && <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add resource</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Resource types" value={totalItems} icon={Boxes} intent="primary" />
        <StatCard label="Low on stock" value={lowStock} icon={AlertTriangle} intent="warning" sub="At or below threshold" />
        <StatCard label="Out of stock" value={outOfStock} icon={AlertTriangle} intent="destructive" />
      </div>

      <div className="rounded-2xl border border-border bg-card">
        {initialData.length === 0 ? (
          <div className="p-5"><EmptyState icon={Boxes} title="No resources yet" description="Add supplies to your inventory." /></div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Resource</TH>
                <TH>Type</TH>
                <TH>Stock level</TH>
                <TH>Location</TH>
                {canManage && <TH className="text-right">Actions</TH>}
              </TR>
            </THead>
            <TBody>
              {initialData.map((r) => {
                const low = r.quantity <= r.threshold;
                const pct = Math.min(100, Math.round((r.quantity / Math.max(r.threshold * 3, 1)) * 100));
                return (
                  <TR key={r.id}>
                    <TD>
                      <p className="font-medium">{r.name}</p>
                      {r.description && <p className="max-w-xs truncate text-xs text-muted-foreground">{r.description}</p>}
                    </TD>
                    <TD><Badge intent="info">{humanize(r.type)}</Badge></TD>
                    <TD>
                      <div className="w-40">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-semibold">{r.quantity} {r.unit}</span>
                          {low && <span className="font-medium text-warning">Low</span>}
                        </div>
                        <Progress value={pct} intent={r.quantity === 0 ? "destructive" : low ? "warning" : "success"} />
                      </div>
                    </TD>
                    <TD className="text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{r.location?.name || "—"}</span>
                    </TD>
                    {canManage && (
                      <TD className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="outline" size="sm" disabled={r.quantity === 0} onClick={() => setAllocFor(r)}>
                            <Send className="h-3.5 w-3.5" /> Allocate
                          </Button>
                          {role === "ADMIN" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4" /></Button>
                          )}
                        </div>
                      </TD>
                    )}
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </div>

      {/* Add resource */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add resource to inventory"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Add resource"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Resource name">
            <Input required placeholder="e.g. Emergency Food Packets" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
              </Select>
            </Field>
            <Field label="Unit">
              <Input placeholder="units / kg / litres" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Quantity">
              <Input type="number" min={0} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            </Field>
            <Field label="Low-stock threshold">
              <Input type="number" min={0} value={form.threshold} onChange={(e) => setForm({ ...form, threshold: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Storage location">
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
          <Field label="Description (optional)">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
        </form>
      </Modal>

      {/* Allocate */}
      <Modal
        open={!!allocFor}
        onClose={() => setAllocFor(null)}
        title={`Allocate ${allocFor?.name || ""}`}
        description={allocFor ? `${allocFor.quantity} ${allocFor.unit} available in stock.` : ""}
        footer={
          <>
            <Button variant="outline" onClick={() => setAllocFor(null)}>Cancel</Button>
            <Button onClick={allocate} disabled={saving}>{saving ? <Spinner /> : "Confirm allocation"}</Button>
          </>
        }
      >
        {allocFor && (
          <form onSubmit={allocate} className="space-y-4">
            <Field label={`Quantity to allocate (${allocFor.unit})`}>
              <Input type="number" min={1} max={allocFor.quantity} value={alloc.quantity} onChange={(e) => setAlloc({ ...alloc, quantity: Number(e.target.value) })} />
            </Field>
            <Field label="Assign to rescue operation (optional)">
              <Select value={alloc.rescueOperationId} onChange={(e) => setAlloc({ ...alloc, rescueOperationId: e.target.value })}>
                <option value="">General distribution</option>
                {operations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </Select>
            </Field>
            <Field label="Notes">
              <Textarea placeholder="Purpose of allocation" value={alloc.notes} onChange={(e) => setAlloc({ ...alloc, notes: e.target.value })} />
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
