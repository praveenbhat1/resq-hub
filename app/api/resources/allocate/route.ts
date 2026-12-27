import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { handle, ok } from "@/lib/api";
import { z } from "zod";

const schema = z.object({
  resourceId: z.string(),
  quantity: z.coerce.number().min(1),
  rescueOperationId: z.string().optional().nullable(),
  notes: z.string().optional(),
});

export const POST = handle(async (req: NextRequest) => {
  const user = await requireRole("ADMIN", "RESPONDER");
  const data = schema.parse(await req.json());

  const resource = await db.resource.findUnique({ where: { id: data.resourceId } });
  if (!resource) return ok({ error: "Resource not found" }, 404);
  if (data.quantity > resource.quantity) {
    return ok({ error: `Only ${resource.quantity} ${resource.unit} available` }, 400);
  }

  const [, updated] = await db.$transaction([
    db.resourceAllocation.create({
      data: {
        resourceId: data.resourceId,
        quantity: data.quantity,
        rescueOperationId: data.rescueOperationId || null,
        notes: data.notes,
        userId: user.id,
      },
    }),
    db.resource.update({
      where: { id: data.resourceId },
      data: {
        quantity: { decrement: data.quantity },
        isAvailable: resource.quantity - data.quantity > 0,
      },
    }),
  ]);
  return ok(updated, 201);
});
