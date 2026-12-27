import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { userUpdateSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  const admin = await requireRole("ADMIN");
  const { id } = await params;
  const data = userUpdateSchema.parse(await req.json());

  if (id === admin.id && data.role && data.role !== "ADMIN") {
    return ok({ error: "You cannot change your own admin role" }, 400);
  }

  const user = await db.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, status: true },
  });
  return ok(user);
});
