import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const POST = handle(async (req: NextRequest) => {
  const data = registerSchema.parse(await req.json());

  const existing = await db.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return ok({ error: "An account with this email already exists" }, 409);
  }

  const user = await db.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      password: await hashPassword(data.password),
      // Only PUBLIC and RESPONDER can self-register; admins are seeded/promoted.
      role: data.role === "RESPONDER" ? "RESPONDER" : "PUBLIC",
    },
  });

  const session = { id: user.id, email: user.email, name: user.name, role: user.role as any };
  await createSession(session);
  return ok({ user: session }, 201);
});
