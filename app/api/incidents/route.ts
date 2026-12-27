import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { incidentSchema } from "@/lib/validation";
import { handle, ok } from "@/lib/api";

export const GET = handle(async (req: NextRequest) => {
  const user = await requireUser();
  const { searchParams } = new URL(req.url);
  const mine = searchParams.get("mine") === "1";
  const status = searchParams.get("status") || undefined;

  const incidents = await db.incidentReport.findMany({
    where: {
      ...(mine ? { reporterId: user.id } : {}),
      ...(status ? { status } : {}),
    },
    include: {
      reporter: { select: { name: true, email: true } },
      location: true,
      disaster: { select: { name: true, type: true } },
    },
    orderBy: { reportedAt: "desc" },
  });
  return ok(incidents);
});

export const POST = handle(async (req: NextRequest) => {
  const user = await requireUser();
  const data = incidentSchema.parse(await req.json());

  const location = await db.location.create({
    data: {
      name: data.location.name,
      address: data.location.address,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      type: "INCIDENT",
    },
  });

  const incident = await db.incidentReport.create({
    data: {
      title: data.title,
      description: data.description,
      severity: data.severity,
      disasterId: data.disasterId || null,
      locationId: location.id,
      reporterId: user.id,
    },
    include: { location: true, disaster: true },
  });
  return ok(incident, 201);
});
