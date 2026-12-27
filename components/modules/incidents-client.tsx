"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Siren, Plus, Trash2, MapPin, Search } from "lucide-react";
import { PageHeader } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState, Spinner, Avatar } from "@/components/ui/misc";
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES, humanize } from "@/lib/constants";
import { api } from "@/lib/client";
import { timeAgo } from "@/lib/utils";

type Incident = any;

export function IncidentsClient({
  initialData,
  disasters,
  role,
}: {
  initialData: Incident[];
  disasters: { id: string; name: string }[];
  role: string;
}) {
  const router = useRouter();
  const isStaff = role === "ADMIN" || role === "RESPONDER";
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");

  const [form, setForm] = React.useState({
    title: "",
    description: "",
    severity: "MEDIUM",
    disasterId: "",
    address: "",
    lat: null as number | null,
    lng: null as number | null,
  });
  const [locating, setLocating] = React.useState(false);

  function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error("Geolocation isn't supported by this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: f.address || `Near ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        }));
        setLocating(false);
        toast.success("Location captured");
      },
      () => {
        toast.error("Couldn't get your location. Enable location access.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const filtered = initialData.filter((i) => {
    const matchesQuery =
      !query ||
      i.title.toLowerCase().includes(query.toLowerCase()) ||
      i.reporter.name.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !statusFilter || i.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/incidents", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          severity: form.severity,
          disasterId: form.disasterId || null,
          location: {
            address: form.address,
            name: form.address,
            ...(form.lat != null && form.lng != null ? { latitude: form.lat, longitude: form.lng } : {}),
          },
        }),
      });
      toast.success("Incident reported. Authorities have been notified.");
      setOpen(false);
      setForm({ title: "", description: "", severity: "MEDIUM", disasterId: "", address: "", lat: null, lng: null });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await api(`/api/incidents/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(`Status set to ${humanize(status)}`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this incident report?")) return;
    try {
      await api(`/api/incidents/${id}`, { method: "DELETE" });
      toast.success("Incident deleted");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Incident Reports"
        description={isStaff ? "All reported incidents across the platform." : "Emergencies you have reported."}
        action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Report incident</Button>}
      />

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search incidents..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select className="sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {INCIDENT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card">
        {filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={Siren} title="No incidents found" description="Report an incident to get started." action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Report incident</Button>} />
          </div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Incident</TH>
                {isStaff && <TH>Reporter</TH>}
                <TH>Severity</TH>
                <TH>Status</TH>
                <TH>Reported</TH>
                <TH className="text-right">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {filtered.map((inc) => (
                <TR key={inc.id}>
                  <TD>
                    <div className="max-w-xs">
                      <p className="font-medium">{inc.title}</p>
                      <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {inc.location?.address || inc.location?.name || "Unspecified"}
                        {inc.disaster && ` · ${inc.disaster.name}`}
                      </p>
                    </div>
                  </TD>
                  {isStaff && (
                    <TD>
                      <div className="flex items-center gap-2">
                        <Avatar name={inc.reporter.name} className="h-7 w-7" />
                        <span className="text-sm">{inc.reporter.name}</span>
                      </div>
                    </TD>
                  )}
                  <TD><StatusBadge value={inc.severity} /></TD>
                  <TD>
                    {isStaff ? (
                      <Select
                        className="h-8 w-36 text-xs"
                        value={inc.status}
                        onChange={(e) => updateStatus(inc.id, e.target.value)}
                      >
                        {INCIDENT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
                      </Select>
                    ) : (
                      <StatusBadge value={inc.status} />
                    )}
                  </TD>
                  <TD className="whitespace-nowrap text-sm text-muted-foreground">{timeAgo(inc.reportedAt)}</TD>
                  <TD className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => remove(inc.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Report an incident"
        description="Provide as much detail as possible to help responders act quickly."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving}>{saving ? <Spinner /> : "Submit report"}</Button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-4">
          <Field label="Title">
            <Input required placeholder="e.g. Family stranded on rooftop" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Description">
            <Textarea required placeholder="Describe the situation, number of people affected, immediate needs..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Severity">
              <Select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {INCIDENT_SEVERITIES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
              </Select>
            </Field>
            <Field label="Related disaster (optional)">
              <Select value={form.disasterId} onChange={(e) => setForm({ ...form, disasterId: e.target.value })}>
                <option value="">None / unknown</option>
                {disasters.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Location / address" hint={form.lat != null ? `GPS captured: ${form.lat.toFixed(4)}, ${form.lng!.toFixed(4)}` : "Tap 'Use my location' to attach precise GPS coordinates."}>
            <div className="flex gap-2">
              <Input className="flex-1" placeholder="e.g. 4th cross, Riverside District" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <Button type="button" variant="outline" onClick={useMyLocation} disabled={locating} className="shrink-0">
                {locating ? <Spinner /> : <MapPin className="h-4 w-4" />}
                <span className="hidden sm:inline">Use my location</span>
              </Button>
            </div>
          </Field>
        </form>
      </Modal>
    </div>
  );
}
