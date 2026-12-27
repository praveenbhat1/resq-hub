import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const POST = handle(async (req: NextRequest) => {
  const { email, password } = loginSchema.parse(await req.json());

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.password))) {
    return ok({ error: "Invalid email or password" }, 401);
  }
  if (user.status === "INACTIVE") {
    return ok({ error: "This account has been deactivated" }, 403);
  }

  const session = { id: user.id, email: user.email, name: user.name, role: user.role as any };
  await createSession(session);
  return ok({ user: session });
});
