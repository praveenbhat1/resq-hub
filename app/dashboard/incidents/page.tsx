import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { IncidentsClient } from "@/components/modules/incidents-client";

export const dynamic = "force-dynamic";

export default async function IncidentsPage() {
  const user = (await getSession())!;
  const isStaff = user.role === "ADMIN" || user.role === "RESPONDER";

  const [incidents, disasters] = await Promise.all([
    db.incidentReport.findMany({
      where: isStaff ? {} : { reporterId: user.id },
      include: {
        reporter: { select: { name: true, email: true } },
        location: true,
        disaster: { select: { name: true } },
      },
      orderBy: { reportedAt: "desc" },
    }),
    db.disaster.findMany({
      where: { status: { in: ["ACTIVE", "MONITORING"] } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <IncidentsClient
      initialData={JSON.parse(JSON.stringify(incidents))}
      disasters={disasters}
      role={user.role}
    />
  );
}
