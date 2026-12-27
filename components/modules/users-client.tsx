"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Users, Search, ShieldCheck, LifeBuoy, User } from "lucide-react";
import { PageHeader, StatCard } from "@/components/dashboard/parts";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Avatar, EmptyState } from "@/components/ui/misc";
import { ROLES, ROLE_LABELS, humanize } from "@/lib/constants";
import { api } from "@/lib/client";
import { formatDate } from "@/lib/utils";

const ROLE_ICON: Record<string, any> = { ADMIN: ShieldCheck, RESPONDER: LifeBuoy, PUBLIC: User };
const ROLE_INTENT: Record<string, any> = { ADMIN: "primary", RESPONDER: "warning", PUBLIC: "info" };

export function UsersClient({
  initialData, role, currentUserId,
}: {
  initialData: any[];
  role: string;
  currentUserId: string;
}) {
  const router = useRouter();
  const isAdmin = role === "ADMIN";
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");

  const filtered = initialData.filter((u) => {
    const mq = !query || u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase());
    const mr = !roleFilter || u.role === roleFilter;
    return mq && mr;
  });

  const counts = {
    admin: initialData.filter((u) => u.role === "ADMIN").length,
    responder: initialData.filter((u) => u.role === "RESPONDER").length,
    citizen: initialData.filter((u) => u.role === "PUBLIC").length,
  };

  async function changeRole(id: string, newRole: string) {
    try {
      await api(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify({ role: newRole }) });
      toast.success(`Role updated to ${ROLE_LABELS[newRole as keyof typeof ROLE_LABELS]}`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function toggleStatus(id: string, status: string) {
    const next = status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await api(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      toast.success(`Account ${next === "ACTIVE" ? "activated" : "deactivated"}`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <PageHeader title="User Management" description="Manage roles and access across the platform." />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Administrators" value={counts.admin} icon={ShieldCheck} intent="primary" />
        <StatCard label="Responders" value={counts.responder} icon={LifeBuoy} intent="warning" />
        <StatCard label="Citizens" value={counts.citizen} icon={User} intent="accent" />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by name or email..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select className="sm:w-48" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card">
        {filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={Users} title="No users found" /></div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>User</TH>
                <TH>Role</TH>
                <TH>Activity</TH>
                <TH>Joined</TH>
                <TH>Status</TH>
                {isAdmin && <TH className="text-right">Manage</TH>}
              </TR>
            </THead>
            <TBody>
              {filtered.map((u) => {
                const RoleIcon = ROLE_ICON[u.role] || User;
                const isSelf = u.id === currentUserId;
                return (
                  <TR key={u.id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} />
                        <div>
                          <p className="font-medium">{u.name}{isSelf && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                          {u.skills && <p className="text-xs text-muted-foreground">Skills: {u.skills}</p>}
                        </div>
                      </div>
                    </TD>
                    <TD>
                      <Badge intent={ROLE_INTENT[u.role]}><RoleIcon className="h-3 w-3" /> {ROLE_LABELS[u.role as keyof typeof ROLE_LABELS]}</Badge>
                    </TD>
                    <TD className="text-sm text-muted-foreground">
                      {u._count.incidentReports} reports · {u._count.ledOperations} ops
                    </TD>
                    <TD className="whitespace-nowrap text-sm text-muted-foreground">{formatDate(u.createdAt)}</TD>
                    <TD>
                      <Badge intent={u.status === "ACTIVE" ? "success" : "muted"}>{humanize(u.status)}</Badge>
                    </TD>
                    {isAdmin && (
                      <TD>
                        <div className="flex items-center justify-end gap-2">
                          <Select
                            className="h-8 w-32 text-xs"
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => changeRole(u.id, e.target.value)}
                          >
                            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                          </Select>
                          <button
                            disabled={isSelf}
                            onClick={() => toggleStatus(u.id, u.status)}
                            className="text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-40"
                          >
                            {u.status === "ACTIVE" ? "Deactivate" : "Activate"}
                          </button>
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
    </div>
  );
}
