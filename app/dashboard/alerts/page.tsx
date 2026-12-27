import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AlertsClient } from "@/components/modules/alerts-client";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const user = (await getSession())!;
  const targets =
    user.role === "PUBLIC" ? ["ALL", "PUBLIC"] : ["ALL", "PUBLIC", "RESPONDER"];

  const [alerts, disasters] = await Promise.all([
    db.alert.findMany({
      where: { target: { in: targets } },
      include: {
        createdBy: { select: { name: true } },
        disaster: { select: { name: true } },
      },
      orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
    }),
    db.disaster.findMany({
      where: { status: { in: ["ACTIVE", "MONITORING"] } },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <AlertsClient
      initialData={JSON.parse(JSON.stringify(alerts))}
      disasters={disasters}
      role={user.role}
    />
  );
}
