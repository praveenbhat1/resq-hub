import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { operationUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN", "RESPONDER");
  const { id } = await params;
  const data = operationUpdateSchema.parse(await req.json());

  const patch: Record<string, unknown> = { ...data };
  if (data.status === "IN_PROGRESS") patch.startTime = new Date();
  if (data.status === "COMPLETED" || data.status === "CANCELLED")
    patch.endTime = new Date();

  const operation = await db.rescueOperation.update({
    where: { id },
    data: patch,
  });
  return ok(operation);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN");
  const { id } = await params;
  await db.resourceAllocation.updateMany({
    where: { rescueOperationId: id },
    data: { rescueOperationId: null },
  });
  await db.rescueOperation.delete({ where: { id } });
  return ok({ success: true });
});
