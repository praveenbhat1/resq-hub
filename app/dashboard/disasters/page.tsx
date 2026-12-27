import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { DisastersClient } from "@/components/modules/disasters-client";

export const dynamic = "force-dynamic";

export default async function DisastersPage() {
  const user = (await getSession())!;
  const disasters = await db.disaster.findMany({
    include: {
      location: true,
      _count: { select: { incidentReports: true, rescueOperations: true, alerts: true } },
    },
    orderBy: [{ status: "asc" }, { severity: "desc" }],
  });

  return (
    <DisastersClient
      initialData={JSON.parse(JSON.stringify(disasters))}
      role={user.role}
    />
  );
}
