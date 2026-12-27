import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { UsersClient } from "@/components/modules/users-client";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const user = (await getSession())!;
  if (user.role !== "ADMIN" && user.role !== "RESPONDER") redirect("/dashboard");

  const users = await db.user.findMany({
    select: {
      id: true, name: true, email: true, phone: true, role: true, status: true,
      skills: true, createdAt: true,
      _count: { select: { incidentReports: true, ledOperations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <UsersClient
      initialData={JSON.parse(JSON.stringify(users))}
      role={user.role}
      currentUserId={user.id}
    />
  );
}
