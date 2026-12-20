"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import type { GlobePin } from "@/components/globe/geo";

function FitBounds({ pins }: { pins: GlobePin[] }) {
  const map = useMap();
  useEffect(() => {
    if (pins.length === 0) return;
    const bounds = L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds.pad(0.3), { maxZoom: 5, animate: false });
  }, [pins, map]);
  return null;
}

function FlyTo({ pin }: { pin: GlobePin | null }) {
  const map = useMap();
  useEffect(() => {
    if (pin) map.flyTo([pin.lat, pin.lng], Math.max(map.getZoom(), 4), { duration: 0.8 });
  }, [pin, map]);
  return null;
}

const icon = (pin: GlobePin, selected: boolean) =>
  L.divIcon({
    className: "",
    html: `<div class="map-pin ${pin.status === "BEEN" ? "been" : "next"} ${selected ? "is-selected" : ""}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

/** The flat alternative to the globe: the same pins on a night-graded map. */
export function AtlasMapInner({
  pins,
  selectedId,
  onSelect,
}: {
  pins: GlobePin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const selected = pins.find((p) => p.id === selectedId) ?? null;
  return (
    <MapContainer
      center={[25, 20]}
      zoom={2}
      minZoom={2}
      maxZoom={9}
      scrollWheelZoom={false}
      className="atlas-map h-full w-full"
      worldCopyJump
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        className="atlas-tile-dark"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <FitBounds pins={pins} />
      <FlyTo pin={selected} />
      {pins.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={icon(p, p.id === selectedId)}
          title={p.name}
          eventHandlers={{ click: () => onSelect(p.id) }}
        />
      ))}
    </MapContainer>
  );
}
