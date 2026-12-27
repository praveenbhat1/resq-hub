import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { disasterUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN", "RESPONDER");
  const { id } = await params;
  const data = disasterUpdateSchema.parse(await req.json());
  const disaster = await db.disaster.update({
    where: { id },
    data: {
      ...data,
      endDate: data.status === "RESOLVED" ? new Date() : undefined,
    },
  });
  return ok(disaster);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN");
  const { id } = await params;
  await db.$transaction([
    db.alert.updateMany({ where: { disasterId: id }, data: { disasterId: null } }),
    db.incidentReport.updateMany({ where: { disasterId: id }, data: { disasterId: null } }),
    db.rescueOperation.updateMany({ where: { disasterId: id }, data: { disasterId: null } }),
    db.disaster.delete({ where: { id } }),
  ]);
  return ok({ success: true });
});
