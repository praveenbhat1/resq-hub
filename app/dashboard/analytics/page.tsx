import { redirect } from "next/navigation";
import { Siren, Activity, LifeBuoy, Home, Boxes, Radio, Users, MessageSquare } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PageHeader, StatCard, SectionCard } from "@/components/dashboard/parts";
import { TrendChart, CategoryBar, DonutChart } from "@/components/dashboard/charts";
import { EmptyState } from "@/components/ui/misc";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = (await getSession())!;
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [
    users, disasters, activeDisasters, incidents, resolved, alerts, activeAlerts,
    shelters, operations, rescued, resources, lowRes,
    bySeverity, byStatus, byType, pendingFeedback,
  ] = await Promise.all([
    db.user.count(),
    db.disaster.count(),
    db.disaster.count({ where: { status: "ACTIVE" } }),
    db.incidentReport.count(),
    db.incidentReport.count({ where: { status: "RESOLVED" } }),
    db.alert.count(),
    db.alert.count({ where: { isActive: true } }),
    db.shelter.findMany({ select: { capacity: true, currentOccupancy: true } }),
    db.rescueOperation.count(),
    db.rescueOperation.aggregate({ _sum: { peopleRescued: true } }),
    db.resource.count(),
    db.resource.findMany({ select: { quantity: true, threshold: true } }),
    db.incidentReport.groupBy({ by: ["severity"], _count: true }),
    db.incidentReport.groupBy({ by: ["status"], _count: true }),
    db.disaster.groupBy({ by: ["type"], _count: true }),
    db.feedback.count({ where: { status: "PENDING" } }),
  ]);

  const shelterCap = shelters.reduce((a, s) => a + s.capacity, 0);
  const shelterOcc = shelters.reduce((a, s) => a + s.currentOccupancy, 0);
  const lowStock = lowRes.filter((r) => r.quantity <= r.threshold).length;
  const resolveRate = incidents ? Math.round((resolved / incidents) * 100) : 0;

  // 7-day trend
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

  const severityData = bySeverity.map((r) => ({ name: r.severity, value: r._count }));
  const statusData = byStatus.map((r) => ({ name: r.status, value: r._count }));
  const typeData = byType.map((r) => ({ name: r.type, value: r._count }));

  return (
    <div>
      <PageHeader title="Analytics" description="Operational overview and disaster response trends." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total incidents" value={incidents} icon={Siren} intent="warning" sub={`${resolveRate}% resolved`} />
        <StatCard label="Disasters tracked" value={disasters} icon={Activity} intent="destructive" sub={`${activeDisasters} active`} />
        <StatCard label="People rescued" value={(rescued._sum.peopleRescued || 0).toLocaleString()} icon={LifeBuoy} intent="success" sub={`${operations} operations`} />
        <StatCard label="Registered users" value={users} icon={Users} intent="primary" />
        <StatCard label="Shelter occupancy" value={`${shelterCap ? Math.round((shelterOcc / shelterCap) * 100) : 0}%`} icon={Home} intent="accent" sub={`${shelters.length} shelters`} />
        <StatCard label="Resource types" value={resources} icon={Boxes} intent="primary" sub={`${lowStock} low on stock`} />
        <StatCard label="Alerts issued" value={alerts} icon={Radio} intent="accent" sub={`${activeAlerts} active`} />
        <StatCard label="Pending feedback" value={pendingFeedback} icon={MessageSquare} intent="warning" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <SectionCard className="lg:col-span-2" title="Incident reports — last 7 days" description="Daily reporting volume">
          <TrendChart data={trend} />
        </SectionCard>
        <SectionCard title="Incidents by severity">
          {severityData.length ? <DonutChart data={severityData} /> : <EmptyState icon={Siren} title="No data" />}
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SectionCard title="Incidents by status">
          {statusData.length ? <CategoryBar data={statusData} /> : <EmptyState icon={Siren} title="No data" />}
        </SectionCard>
        <SectionCard title="Disasters by type">
          {typeData.length ? <CategoryBar data={typeData} /> : <EmptyState icon={Activity} title="No data" />}
        </SectionCard>
      </div>
    </div>
  );
}
