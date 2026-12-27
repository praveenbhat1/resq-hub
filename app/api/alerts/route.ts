import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, requireRole } from "@/lib/auth";
import { alertSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async (req: NextRequest) => {
  const user = await getSession();
  const { searchParams } = new URL(req.url);
  const activeOnly = searchParams.get("active") === "1";

  // Public (unauthenticated) callers only see ALL/PUBLIC active alerts.
  const targets = !user
    ? ["ALL", "PUBLIC"]
    : user.role === "RESPONDER"
      ? ["ALL", "PUBLIC", "RESPONDER"]
      : user.role === "ADMIN"
        ? ["ALL", "PUBLIC", "RESPONDER"]
        : ["ALL", "PUBLIC"];

  const alerts = await db.alert.findMany({
    where: {
      target: { in: targets },
      ...(activeOnly || !user ? { isActive: true } : {}),
    },
    include: {
      createdBy: { select: { name: true } },
      disaster: { select: { name: true, type: true } },
    },
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });
  return ok(alerts);
});

export const POST = handle(async (req: NextRequest) => {
  const user = await requireRole("ADMIN", "RESPONDER");
  const data = alertSchema.parse(await req.json());

  const alert = await db.alert.create({
    data: {
      title: data.title,
      message: data.message,
      type: data.type,
      priority: data.priority,
      target: data.target,
      disasterId: data.disasterId || null,
      createdById: user.id,
    },
    include: { createdBy: { select: { name: true } } },
  });
  return ok(alert, 201);
});
