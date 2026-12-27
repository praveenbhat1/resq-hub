import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { SheltersClient } from "@/components/modules/shelters-client";

export const dynamic = "force-dynamic";

export default async function SheltersPage() {
  const user = (await getSession())!;
  const shelters = await db.shelter.findMany({
    include: { location: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <SheltersClient initialData={JSON.parse(JSON.stringify(shelters))} role={user.role} />
  );
}
