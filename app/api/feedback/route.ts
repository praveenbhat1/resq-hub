import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { feedbackSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async (req: NextRequest) => {
  const user = await requireUser();
  // Citizens see their own feedback; responders/admins see all.
  const feedback = await db.feedback.findMany({
    where: user.role === "PUBLIC" ? { userId: user.id } : {},
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(feedback);
});

export const POST = handle(async (req: NextRequest) => {
  const user = await requireUser();
  const data = feedbackSchema.parse(await req.json());
  const feedback = await db.feedback.create({
    data: { ...data, userId: user.id },
  });
  return ok(feedback, 201);
});
