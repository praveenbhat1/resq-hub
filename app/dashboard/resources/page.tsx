import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ResourcesClient } from "@/components/modules/resources-client";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const user = (await getSession())!;
  const [resources, operations] = await Promise.all([
    db.resource.findMany({
      include: { location: true, _count: { select: { allocations: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.rescueOperation.findMany({
      where: { status: { in: ["PLANNED", "IN_PROGRESS"] } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <ResourcesClient
      initialData={JSON.parse(JSON.stringify(resources))}
      operations={operations}
      role={user.role}
    />
  );
}
