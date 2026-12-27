import Link from "next/link";
import {
  Siren,
  Activity,
  Radio,
  Home,
  LifeBuoy,
  Boxes,
  AlertTriangle,
  ArrowRight,
  Users,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { StatCard, PageHeader, SectionCard } from "@/components/dashboard/parts";
import { TrendChart } from "@/components/dashboard/charts";
import { StatusBadge } from "@/components/ui/badge";
import { Progress, EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { humanize } from "@/lib/constants";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const user = (await getSession())!;
  const isStaff = user.role === "ADMIN" || user.role === "RESPONDER";

  const [
    activeDisasters,
    openIncidents,
    myIncidents,
    resolvedIncidents,
    activeAlerts,
    shelters,
    operations,
    rescued,
    resources,
    lowResources,
    recentIncidents,
    latestAlerts,
    pendingFeedback,
    userCount,
  ] = await Promise.all([
    db.disaster.count({ where: { status: "ACTIVE" } }),
    db.incidentReport.count({ where: { status: { in: ["REPORTED", "INVESTIGATING", "IN_PROGRESS"] } } }),
    db.incidentReport.count({ where: { reporterId: user.id } }),
    db.incidentReport.count({ where: { status: "RESOLVED" } }),
    db.alert.count({ where: { isActive: true } }),
    db.shelter.findMany({ select: { capacity: true, currentOccupancy: true } }),
    db.rescueOperation.count({ where: { status: "IN_PROGRESS" } }),
    db.rescueOperation.aggregate({ _sum: { peopleRescued: true } }),
    db.resource.count(),
    db.resource.findMany({ select: { quantity: true, threshold: true } }),
    db.incidentReport.findMany({
      where: isStaff ? {} : { reporterId: user.id },
      include: { reporter: { select: { name: true } }, disaster: { select: { name: true } } },
      orderBy: { reportedAt: "desc" },
      take: 6,
    }),
    db.alert.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    db.feedback.count({ where: { status: "PENDING" } }),
    db.user.count(),
  ]);

  const shelterCap = shelters.reduce((a, s) => a + s.capacity, 0);
  const shelterOcc = shelters.reduce((a, s) => a + s.currentOccupancy, 0);
  const lowStock = lowResources.filter((r) => r.quantity <= r.threshold).length;
  const occPct = shelterCap ? Math.round((shelterOcc / shelterCap) * 100) : 0;

  // 7-day incident trend
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const trendRows = await db.incidentReport.findMany({
    where: { reportedAt: { gte: since } },
    select: { reportedAt: true },
  });
  const trend: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    trend.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      count: trendRows.filter((r) => r.reportedAt >= d && r.reportedAt < next).length,
    });
  }

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description={
          isStaff
            ? "Real-time overview of the disaster response operation."
            : "Your reports, alerts and safety information at a glance."
        }
        action={
          <Link href="/dashboard/incidents">
            <Button><Siren className="h-4 w-4" /> Report incident</Button>
          </Link>
        }
      />

      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active disasters" value={activeDisasters} icon={Activity} intent="destructive" sub="Currently being coordinated" />
        {isStaff ? (
          <StatCard label="Open incidents" value={openIncidents} icon={Siren} intent="warning" sub={`${resolvedIncidents} resolved to date`} />
        ) : (
          <StatCard label="My reports" value={myIncidents} icon={Siren} intent="warning" sub="Incidents you've submitted" />
        )}
        <StatCard label="Active alerts" value={activeAlerts} icon={Radio} intent="accent" sub="Live broadcasts" />
        {isStaff ? (
          <StatCard label="People rescued" value={(rescued._sum.peopleRescued || 0).toLocaleString()} icon={LifeBuoy} intent="success" sub={`${operations} operations in progress`} />
        ) : (
          <StatCard label="Relief shelters" value={shelters.length} icon={Home} intent="success" sub={`${occPct}% occupied`} />
        )}
      </div>

      {isStaff && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Shelter occupancy" value={`${occPct}%`} icon={Home} intent="primary" sub={`${shelterOcc.toLocaleString()} / ${shelterCap.toLocaleString()} spaces`} />
          <StatCard label="Resource types" value={resources} icon={Boxes} intent="accent" sub={lowStock ? `${lowStock} low on stock` : "All well stocked"} />
          <StatCard label="Pending feedback" value={pendingFeedback} icon={MessageSquare} intent="warning" sub="Awaiting review" />
          {user.role === "ADMIN" && (
            <StatCard label="Registered users" value={userCount} icon={Users} intent="primary" sub="Across all roles" />
          )}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Trend + recent */}
        <div className="lg:col-span-2 space-y-6">
          <SectionCard title="Incident reports — last 7 days" description="Daily volume of new reports across the platform">
            <TrendChart data={trend} />
          </SectionCard>

          <SectionCard
            title={isStaff ? "Recent incidents" : "My recent reports"}
            action={
              <Link href="/dashboard/incidents" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            }
          >
            {recentIncidents.length === 0 ? (
              <EmptyState icon={Siren} title="No incidents yet" description="Reported incidents will appear here." />
            ) : (
              <div className="space-y-1">
                {recentIncidents.map((inc) => (
                  <div key={inc.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-secondary/50">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                      <Siren className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{inc.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {isStaff ? inc.reporter.name : humanize(inc.disaster?.name || "General")} · {timeAgo(inc.reportedAt)}
                      </p>
                    </div>
                    <StatusBadge value={inc.severity} />
                    <StatusBadge value={inc.status} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Alerts */}
        <div className="space-y-6">
          <SectionCard
            title="Live alerts"
            action={
              <Link href="/dashboard/alerts" className="text-sm font-medium text-primary hover:underline">
                All
              </Link>
            }
          >
            {latestAlerts.length === 0 ? (
              <EmptyState icon={Radio} title="No active alerts" />
            ) : (
              <div className="space-y-3">
                {latestAlerts.map((a) => (
                  <div key={a.id} className="rounded-xl border border-border p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge value={a.priority} />
                      <span className="text-xs text-muted-foreground">{timeAgo(a.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">{a.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{a.message}</p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {isStaff && (
            <SectionCard title="Shelter capacity">
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-5xl leading-none tracking-[-0.02em]">{occPct}%</span>
                  <span className="text-sm text-muted-foreground">{shelterOcc.toLocaleString()} / {shelterCap.toLocaleString()}</span>
                </div>
                <Progress value={occPct} intent={occPct > 85 ? "destructive" : occPct > 60 ? "warning" : "success"} />
                <p className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                  {occPct > 85 ? (
                    <><AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Shelters nearing capacity</>
                  ) : (
                    <><TrendingUp className="h-3.5 w-3.5 text-success" /> Capacity available across {shelters.length} shelters</>
                  )}
                </p>
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}
