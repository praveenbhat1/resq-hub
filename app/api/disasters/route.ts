import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { disasterSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  await requireUser();
  const disasters = await db.disaster.findMany({
    include: {
      location: true,
      _count: { select: { incidentReports: true, rescueOperations: true, alerts: true } },
    },
    orderBy: [{ status: "asc" }, { severity: "desc" }],
  });
  return ok(disasters);
});

export const POST = handle(async (req: NextRequest) => {
  await requireRole("ADMIN", "RESPONDER");
  const data = disasterSchema.parse(await req.json());

  const location = await db.location.create({
    data: {
      name: data.location.name || data.name,
      address: data.location.address,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      type: "DISASTER_SITE",
    },
  });

  const disaster = await db.disaster.create({
    data: {
      name: data.name,
      type: data.type,
      status: data.status,
      severity: data.severity,
      description: data.description,
      locationId: location.id,
    },
    include: { location: true },
  });
  return ok(disaster, 201);
});
