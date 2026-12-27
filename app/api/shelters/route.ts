import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { shelterSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  await requireUser();
  const shelters = await db.shelter.findMany({
    include: { location: true },
    orderBy: { createdAt: "desc" },
  });
  return ok(shelters);
});

export const POST = handle(async (req: NextRequest) => {
  await requireRole("ADMIN", "RESPONDER");
  const data = shelterSchema.parse(await req.json());

  const location = await db.location.create({
    data: {
      name: data.location.name || data.name,
      address: data.location.address,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      type: "SHELTER",
    },
  });

  const status =
    data.currentOccupancy >= data.capacity ? "FULL" : data.status;

  const shelter = await db.shelter.create({
    data: {
      name: data.name,
      capacity: data.capacity,
      currentOccupancy: data.currentOccupancy,
      facilities: data.facilities,
      contactInfo: data.contactInfo,
      status,
      locationId: location.id,
    },
    include: { location: true },
  });
  return ok(shelter, 201);
});
