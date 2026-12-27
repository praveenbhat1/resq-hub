import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { shelterUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN", "RESPONDER");
  const { id } = await params;
  const data = shelterUpdateSchema.parse(await req.json());

  const current = await db.shelter.findUnique({ where: { id } });
  if (!current) return ok({ error: "Not found" }, 404);

  const capacity = data.capacity ?? current.capacity;
  const occupancy = data.currentOccupancy ?? current.currentOccupancy;
  let status = data.status ?? current.status;
  if (status !== "CLOSED") status = occupancy >= capacity ? "FULL" : "OPEN";

  const shelter = await db.shelter.update({
    where: { id },
    data: { ...data, status },
    include: { location: true },
  });
  return ok(shelter);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN");
  const { id } = await params;
  await db.rescueOperation.updateMany({
    where: { shelterId: id },
    data: { shelterId: null },
  });
  await db.shelter.delete({ where: { id } });
  return ok({ success: true });
});
