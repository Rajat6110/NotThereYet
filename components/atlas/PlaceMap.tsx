"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { DESTINATION_STATUS_LABEL } from "@/types";
import type { DestinationStatus } from "@prisma/client";
import type { AtlasPlace } from "@/components/atlas/AtlasMapInner";

const AtlasMapInner = dynamic(() => import("@/components/atlas/AtlasMapInner").then((m) => m.AtlasMapInner), {
  ssr: false,
  loading: () => <div className="h-[420px] bg-forest-deep" aria-hidden />,
});

/** Dark map + a quiet place panel. The moment belongs to the map, not the card. */
export function PlaceMap({ places, className }: { places: AtlasPlace[]; className?: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(places[0]?.id ?? null);
  const selected = places.find((p) => p.id === selectedId) ?? null;

  // Keep an external selection in sync (used by chapter lists).
  useEffect(() => {
    if (!selectedId && places.length) setSelectedId(places[0].id);
  }, [places, selectedId]);

  return (
    <div className={className}>
      <AtlasMapInner places={places} selectedId={selectedId} onSelect={setSelectedId} className="h-[420px] sm:h-[520px]" />

      <div className="mt-6 min-h-[7.5rem]" aria-live="polite">
        {selected ? (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h3 className="display text-chapter capitalize">{selected.name}</h3>
              <span className="text-meta text-moss">{selected.country}</span>
            </div>
            <p className="text-meta-sm uppercase text-ochre">{DESTINATION_STATUS_LABEL[selected.status]}</p>
            {selected.reason && <p className="mt-2 max-w-measure font-serif italic text-ink/80">{selected.reason}</p>}
          </div>
        ) : (
          <p className="text-meta text-ink/50">Select a place on the map to open the chapter.</p>
        )}
      </div>
    </div>
  );
}

export type { AtlasPlace };
export { DESTINATION_STATUS_LABEL as statusLabel };