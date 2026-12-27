import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  await requireUser();

  const [
    users,
    activeDisasters,
    totalDisasters,
    openIncidents,
    totalIncidents,
    resolvedIncidents,
    activeAlerts,
    shelters,
    operations,
    completedOps,
    resources,
    lowResources,
    incidentsBySeverity,
    incidentsByStatus,
    disastersByType,
    peopleRescuedAgg,
    pendingFeedback,
  ] = await Promise.all([
    db.user.count(),
    db.disaster.count({ where: { status: "ACTIVE" } }),
    db.disaster.count(),
    db.incidentReport.count({ where: { status: { in: ["REPORTED", "INVESTIGATING", "IN_PROGRESS"] } } }),
    db.incidentReport.count(),
    db.incidentReport.count({ where: { status: "RESOLVED" } }),
    db.alert.count({ where: { isActive: true } }),
    db.shelter.findMany({ select: { capacity: true, currentOccupancy: true } }),
    db.rescueOperation.count(),
    db.rescueOperation.count({ where: { status: "COMPLETED" } }),
    db.resource.count(),
    db.resource.findMany({ where: {}, select: { quantity: true, threshold: true } }),
    db.incidentReport.groupBy({ by: ["severity"], _count: true }),
    db.incidentReport.groupBy({ by: ["status"], _count: true }),
    db.disaster.groupBy({ by: ["type"], _count: true }),
    db.rescueOperation.aggregate({ _sum: { peopleRescued: true } }),
    db.feedback.count({ where: { status: "PENDING" } }),
  ]);

  const shelterCapacity = shelters.reduce((a, s) => a + s.capacity, 0);
  const shelterOccupancy = shelters.reduce((a, s) => a + s.currentOccupancy, 0);
  const lowStock = lowResources.filter((r) => r.quantity <= r.threshold).length;

  // Reports over the last 7 days
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const recent = await db.incidentReport.findMany({
    where: { reportedAt: { gte: since } },
    select: { reportedAt: true },
  });
  const days: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      count: recent.filter(
        (r) => r.reportedAt >= d && r.reportedAt < next
      ).length,
    });
  }

  return ok({
    kpis: {
      users,
      activeDisasters,
      totalDisasters,
      openIncidents,
      totalIncidents,
      resolvedIncidents,
      activeAlerts,
      shelterCapacity,
      shelterOccupancy,
      shelterCount: shelters.length,
      operations,
      completedOps,
      resources,
      lowStock,
      peopleRescued: peopleRescuedAgg._sum.peopleRescued || 0,
      pendingFeedback,
    },
    charts: {
      incidentsBySeverity: incidentsBySeverity.map((r) => ({
        name: r.severity,
        value: r._count,
      })),
      incidentsByStatus: incidentsByStatus.map((r) => ({
        name: r.status,
        value: r._count,
      })),
      disastersByType: disastersByType.map((r) => ({
        name: r.type,
        value: r._count,
      })),
      reportsTrend: days,
    },
  });
});
