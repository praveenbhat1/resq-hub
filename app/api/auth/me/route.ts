import { getSession } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  const user = await getSession();
  return ok({ user });
});
