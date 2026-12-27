"use client";

import * as React from "react";
import { MapPin, Navigation, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/misc";

type Shelter = {
  id: string; name: string; lat: number; lng: number;
  capacity: number; currentOccupancy: number; status: string; facilities: string;
};

function haversine(a: [number, number], b: [number, number]) {
  const R = 6371; // km
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function NearestShelters({ shelters }: { shelters: Shelter[] }) {
  const [coords, setCoords] = React.useState<[number, number] | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function locate() {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
        setLoading(false);
      },
      () => {
        setError("Couldn't get your location. Enable location access and try again.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const ranked = React.useMemo(() => {
    const list = shelters
      .filter((s) => s.status !== "CLOSED")
      .map((s) => ({
        ...s,
        distance: coords ? haversine(coords, [s.lat, s.lng]) : null,
      }));
    if (coords) list.sort((a, b) => (a.distance! - b.distance!));
    return list.slice(0, 5);
  }, [shelters, coords]);

  return (
    <div className="space-y-3">
      {!coords && (
        <Button onClick={locate} disabled={loading} className="w-full" variant="outline">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
          Find shelters near me
        </Button>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}

      {ranked.length === 0 ? (
        <p className="text-sm text-muted-foreground">No open shelters available right now.</p>
      ) : (
        ranked.map((s) => {
          const pct = s.capacity ? Math.round((s.currentOccupancy / s.capacity) * 100) : 0;
          return (
            <div key={s.id} className="rounded-lg border border-border p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  {s.distance != null && (
                    <p className="flex items-center gap-1 text-xs text-primary">
                      <MapPin className="h-3 w-3" /> {s.distance.toFixed(1)} km away
                    </p>
                  )}
                </div>
                <StatusBadge value={s.status} />
              </div>
              <div className="mt-2">
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {s.currentOccupancy}/{s.capacity}</span>
                  <span>{pct}% full</span>
                </div>
                <Progress value={pct} intent={pct >= 100 ? "destructive" : pct > 80 ? "warning" : "success"} />
              </div>
            </div>
          );
        })
      )}
      {coords && (
        <Button onClick={locate} variant="ghost" size="sm" className="w-full text-xs">
          <Navigation className="h-3 w-3" /> Update my location
        </Button>
      )}
    </div>
  );
}
