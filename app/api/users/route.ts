import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  await requireRole("ADMIN", "RESPONDER");
  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      status: true,
      skills: true,
      createdAt: true,
      _count: { select: { incidentReports: true, ledOperations: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(users);
});
