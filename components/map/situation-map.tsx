"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import { cn } from "@/lib/utils";

export type MapPoint = {
  id: string;
  kind: "incident" | "shelter" | "disaster" | "resource";
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  status?: string;
};

const KIND_COLOR: Record<MapPoint["kind"], string> = {
  incident: "#e5482a",
  shelter: "#2f7a57",
  disaster: "#c98a1c",
  resource: "#33667f",
};

const KIND_LABEL: Record<MapPoint["kind"], string> = {
  incident: "Incident",
  shelter: "Shelter",
  disaster: "Disaster",
  resource: "Resource hub",
};

export function SituationMap({
  points,
  className,
  height = 520,
}: {
  points: MapPoint[];
  className?: string;
  height?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState<Record<string, boolean>>({
    incident: true,
    shelter: true,
    disaster: true,
    resource: true,
  });
  const mapRef = React.useRef<any>(null);
  const layerRef = React.useRef<any>(null);
  const Lref = React.useRef<any>(null);

  // Init map once
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      Lref.current = L;
      const dark =
        document.documentElement.classList.contains("dark") ||
        !document.documentElement.classList.contains("light");

      const map = L.map(ref.current, { zoomControl: true, attributionControl: true });
      mapRef.current = map;

      const tiles = dark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
      L.tileLayer(tiles, {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19,
      }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);
      map.setView([12.9141, 74.856], 11);
      draw();
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw on filter/points change
  React.useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, points]);

  function draw() {
    const L = Lref.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!L || !map || !layer) return;
    layer.clearLayers();

    const visible = points.filter((p) => active[p.kind] && p.lat && p.lng);
    const bounds: [number, number][] = [];

    visible.forEach((p) => {
      const color = KIND_COLOR[p.kind];
      const pulse = p.kind === "incident" || p.kind === "disaster";
      const icon = L.divIcon({
        className: "",
        html: `<span style="position:relative;display:flex;align-items:center;justify-content:center;">
          ${pulse ? `<span style="position:absolute;width:26px;height:26px;border-radius:50%;background:${color};opacity:.35;animation:rqping 1.8s ease-out infinite;"></span>` : ""}
          <span style="width:14px;height:14px;border-radius:50%;background:${color};border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);"></span>
        </span>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      const marker = L.marker([p.lat, p.lng], { icon }).addTo(layer);
      marker.bindPopup(
        `<div style="font-family:system-ui;min-width:150px">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:${color};font-weight:700">${KIND_LABEL[p.kind]}</div>
          <div style="font-weight:600;margin-top:2px">${escapeHtml(p.title)}</div>
          ${p.subtitle ? `<div style="color:#7a7068;font-size:12px;margin-top:2px">${escapeHtml(p.subtitle)}</div>` : ""}
        </div>`
      );
      bounds.push([p.lat, p.lng]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }

  const counts = points.reduce(
    (acc, p) => ({ ...acc, [p.kind]: (acc[p.kind] || 0) + 1 }),
    {} as Record<string, number>
  );

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card p-3">
        {(Object.keys(KIND_LABEL) as MapPoint["kind"][]).map((k) => (
          <button
            key={k}
            onClick={() => setActive((a) => ({ ...a, [k]: !a[k] }))}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
              active[k]
                ? "border-border bg-secondary"
                : "border-transparent opacity-40 hover:opacity-70"
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOR[k] }} />
            {KIND_LABEL[k]} <span className="text-muted-foreground">({counts[k] || 0})</span>
          </button>
        ))}
      </div>
      <div ref={ref} style={{ height }} className="w-full bg-secondary" />
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string
  );
}
