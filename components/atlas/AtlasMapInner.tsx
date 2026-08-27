"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import type { DestinationStatus } from "@prisma/client";

export type AtlasPlace = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  status: DestinationStatus;
  reason?: string | null;
  image?: string | null;
};

function FitBounds({ places }: { places: AtlasPlace[] }) {
  const map = useMap();
  useEffect(() => {
    if (places.length === 0) return;
    const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds.pad(0.25), { maxZoom: 5, animate: false });
  }, [places, map]);
  return null;
}

function pinIcon(place: AtlasPlace, selected: boolean) {
  const been = place.status === "BEEN";
  return L.divIcon({
    className: "",
    html: `<div class="atlas-pin ${been ? "been" : "next"} ${selected ? "is-selected" : ""}"><span class="core"></span></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

/**
 * The signature element of the whole project: the personal atlas.
 * Been and Next are genuinely different objects — a solid ochre disc
 * versus an outlined, faintly restless ring — never a colour swap.
 */
export function AtlasMapInner({
  places,
  selectedId,
  onSelect,
  className = "h-[420px]",
}: {
  places: AtlasPlace[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  className?: string;
}) {
  const [ready, setReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Leaflet needs a measured container on mount.
    const t = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(t);
  }, []);

  const bounds = useMemo(
    () => (places.length ? L.latLngBounds(places.map((p) => [p.lat, p.lng] as [number, number])) : null),
    [places]
  );

  if (!ready || !bounds) {
    return <div ref={containerRef} className={`atlas-map ${className} bg-forest-deep`} aria-hidden />;
  }

  const center = bounds.getCenter();

  return (
    <div ref={containerRef} className={`atlas-map relative ${className}`} role="region" aria-label="Personal atlas">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={3}
        minZoom={2}
        maxZoom={8}
        scrollWheelZoom={false}
        zoomControl={false}
        attributionControl={true}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="atlas-tile-dark"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <FitBounds places={places} />
        {places.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={pinIcon(p, selectedId === p.id)}
            eventHandlers={{
              click: () => onSelect(selectedId === p.id ? null : p.id),
            }}
          />
        ))}
      </MapContainer>
    </div>
  );
}