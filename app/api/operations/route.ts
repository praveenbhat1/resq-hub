import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { operationSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async () => {
  await requireUser();
  const operations = await db.rescueOperation.findMany({
    include: {
      location: true,
      leader: { select: { name: true } },
      disaster: { select: { name: true, type: true } },
      shelter: { select: { name: true } },
      _count: { select: { resourceAllocations: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(operations);
});

export const POST = handle(async (req: NextRequest) => {
  const user = await requireRole("ADMIN", "RESPONDER");
  const data = operationSchema.parse(await req.json());

  const location = await db.location.create({
    data: {
      name: data.location.name || data.name,
      address: data.location.address,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      type: "DISASTER_SITE",
    },
  });

  const operation = await db.rescueOperation.create({
    data: {
      name: data.name,
      description: data.description,
      status: data.status,
      teamName: data.teamName,
      teamSize: data.teamSize,
      peopleRescued: data.peopleRescued,
      disasterId: data.disasterId || null,
      shelterId: data.shelterId || null,
      leaderId: user.role === "RESPONDER" ? user.id : null,
      locationId: location.id,
      startTime: data.status === "IN_PROGRESS" ? new Date() : null,
    },
    include: { location: true, leader: true },
  });
  return ok(operation, 201);
});
