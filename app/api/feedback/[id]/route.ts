import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { feedbackUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN", "RESPONDER");
  const { id } = await params;
  const data = feedbackUpdateSchema.parse(await req.json());
  const feedback = await db.feedback.update({ where: { id }, data });
  return ok(feedback);
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  await requireRole("ADMIN");
  const { id } = await params;
  await db.feedback.delete({ where: { id } });
  return ok({ success: true });
});
