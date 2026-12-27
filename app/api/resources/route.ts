import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { resourceSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  await requireUser();
  const resources = await db.resource.findMany({
    include: {
      location: true,
      _count: { select: { allocations: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(resources);
});

export const POST = handle(async (req: NextRequest) => {
  await requireRole("ADMIN", "RESPONDER");
  const data = resourceSchema.parse(await req.json());

  const location = await db.location.create({
    data: {
      name: data.location.name || "Resource Hub",
      address: data.location.address,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      type: "RESOURCE_HUB",
    },
  });

  const resource = await db.resource.create({
    data: {
      name: data.name,
      type: data.type,
      quantity: data.quantity,
      unit: data.unit,
      threshold: data.threshold,
      description: data.description,
      isAvailable: data.quantity > 0,
      locationId: location.id,
    },
    include: { location: true },
  });
  return ok(resource, 201);
});
