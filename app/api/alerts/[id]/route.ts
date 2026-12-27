import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({ isActive: z.boolean() });

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN", "RESPONDER");
  const { id } = await params;
  const { isActive } = schema.parse(await req.json());
  const alert = await db.alert.update({ where: { id }, data: { isActive } });
  return ok(alert);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN");
  const { id } = await params;
  await db.alert.delete({ where: { id } });
  return ok({ success: true });
});
