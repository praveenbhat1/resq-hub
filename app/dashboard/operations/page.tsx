import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { OperationsClient } from "@/components/modules/operations-client";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const user = (await getSession())!;
  const [operations, disasters, shelters] = await Promise.all([
    db.rescueOperation.findMany({
      include: {
        location: true,
        leader: { select: { name: true } },
        disaster: { select: { name: true, type: true } },
        shelter: { select: { name: true } },
        _count: { select: { resourceAllocations: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.disaster.findMany({
      where: { status: { in: ["ACTIVE", "MONITORING"] } },
      select: { id: true, name: true },
    }),
    db.shelter.findMany({ select: { id: true, name: true } }),
  ]);
  return (
    <OperationsClient
      initialData={JSON.parse(JSON.stringify(operations))}
      disasters={disasters}
      shelters={shelters}
      role={user.role}
    />
  );
}
