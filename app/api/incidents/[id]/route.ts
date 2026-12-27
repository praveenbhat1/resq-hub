import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { incidentUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  // Responders and admins update incident status.
  await requireRole("RESPONDER", "ADMIN");
  const { id } = await params;
  const data = incidentUpdateSchema.parse(await req.json());

  const incident = await db.incidentReport.update({
    where: { id },
    data: {
      ...data,
      resolvedAt: data.status === "RESOLVED" ? new Date() : undefined,
    },
  });
  return ok(incident);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  const incident = await db.incidentReport.findUnique({ where: { id } });
  if (!incident) return ok({ error: "Not found" }, 404);
  // Owner or admin may delete.
  if (incident.reporterId !== user.id && user.role !== "ADMIN") {
    return ok({ error: "Forbidden" }, 403);
  }
  await db.rescueOperation.updateMany({
    where: { incidentReportId: id },
    data: { incidentReportId: null },
  });
  await db.incidentReport.delete({ where: { id } });
  return ok({ success: true });
});
