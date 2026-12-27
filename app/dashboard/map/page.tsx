import { Map as MapIcon, Navigation } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/parts";
import { SituationMap, type MapPoint } from "@/components/map/situation-map";
import { NearestShelters } from "@/components/map/nearest-shelters";
import { humanize } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  await getSession();

  const [disasters, incidents, shelters, resources] = await Promise.all([
    db.disaster.findMany({
      where: { status: { in: ["ACTIVE", "MONITORING"] } },
      include: { location: true },
    }),
    db.incidentReport.findMany({
      where: { status: { in: ["REPORTED", "INVESTIGATING", "IN_PROGRESS"] } },
      include: { location: true },
    }),
    db.shelter.findMany({ include: { location: true } }),
    db.resource.findMany({ include: { location: true } }),
  ]);

  const points: MapPoint[] = [];

  for (const d of disasters)
    if (d.location)
      points.push({
        id: "d" + d.id, kind: "disaster", lat: d.location.latitude, lng: d.location.longitude,
        title: d.name, subtitle: `${humanize(d.type)} · severity ${d.severity}/10`, status: d.status,
      });

  for (const i of incidents)
    if (i.location)
      points.push({
        id: "i" + i.id, kind: "incident", lat: i.location.latitude, lng: i.location.longitude,
        title: i.title, subtitle: `${humanize(i.severity)} · ${humanize(i.status)}`, status: i.status,
      });

  const shelterList = shelters
    .filter((s) => s.location)
    .map((s) => ({
      id: s.id, name: s.name, lat: s.location!.latitude, lng: s.location!.longitude,
      capacity: s.capacity, currentOccupancy: s.currentOccupancy, status: s.status,
      facilities: s.facilities || "",
    }));

  for (const s of shelters)
    if (s.location)
      points.push({
        id: "s" + s.id, kind: "shelter", lat: s.location.latitude, lng: s.location.longitude,
        title: s.name, subtitle: `${s.currentOccupancy}/${s.capacity} occupied · ${humanize(s.status)}`, status: s.status,
      });

  for (const r of resources)
    if (r.location)
      points.push({
        id: "r" + r.id, kind: "resource", lat: r.location.latitude, lng: r.location.longitude,
        title: r.name, subtitle: `${r.quantity} ${r.unit} · ${humanize(r.type)}`,
      });

  return (
    <div>
      <PageHeader
        title="Live Situation Map"
        description="Real-time geographic view of active incidents, disasters, shelters and resources."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SituationMap points={points} />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapIcon className="h-3.5 w-3.5" /> Toggle categories above. Pulsing markers are active incidents & disasters.
          </p>
        </div>
        <div>
          <div className="rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-2 border-b border-border p-4">
              <Navigation className="h-4 w-4 text-primary" />
              <h3 className="font-semibold">Shelters near you</h3>
            </div>
            <div className="p-4">
              <NearestShelters shelters={shelterList} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
