import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { resourceUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN", "RESPONDER");
  const { id } = await params;
  const data = resourceUpdateSchema.parse(await req.json());

  const patch: Record<string, unknown> = { ...data };
  if (data.quantity !== undefined) patch.isAvailable = data.quantity > 0;

  const resource = await db.resource.update({
    where: { id },
    data: patch,
    include: { location: true },
  });
  return ok(resource);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN");
  const { id } = await params;
  await db.resource.delete({ where: { id } });
  return ok({ success: true });
});
