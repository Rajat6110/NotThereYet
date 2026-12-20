"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Globe } from "@/components/globe/Globe";
import { Photo } from "@/components/ui/Photo";
import { cx } from "@/lib/cx";
import { tripDates } from "@/lib/dates";
import { STATUS_LABEL } from "@/lib/labels";
import type { AtlasPin } from "@/lib/queries";
import type { GlobePoint } from "@/components/globe/geo";

const FlatMap = dynamic(() => import("@/components/atlas/AtlasMapInner").then((m) => m.AtlasMapInner), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-night-raised" />,
});

/**
 * The atlas: pick a place on the globe (or the flat map, or the list) and
 * its chapter opens beside it. Every place is reachable from the list, so
 * nothing depends on being able to drag a 3D globe.
 */
export function AtlasExplorer({ pins, route }: { pins: AtlasPin[]; route: GlobePoint[] }) {
  const [view, setView] = useState<"globe" | "map">("globe");
  const [selectedId, setSelectedId] = useState<string | null>(pins[0]?.id ?? null);
  const selected = pins.find((p) => p.id === selectedId) ?? null;
  const been = pins.filter((p) => p.status === "BEEN");
  const open = pins.filter((p) => p.status !== "BEEN");

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
      <div>
        <div className="mb-4 inline-flex rounded-full border border-night-line p-1" role="group" aria-label="Atlas view">
          {(["globe", "map"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cx(
                "rounded-full px-4 py-1.5 text-sm transition-colors",
                view === v ? "bg-snow text-night" : "text-snow/70 hover:text-snow"
              )}
            >
              {v === "globe" ? "Globe" : "Flat map"}
            </button>
          ))}
        </div>

        <div className="relative aspect-square overflow-hidden rounded-[1.5rem] border border-night-line bg-[radial-gradient(circle_at_50%_45%,#132540,#070d17_70%)] sm:aspect-[4/3]">
          {view === "globe" ? (
            <Globe
              pins={pins}
              route={route}
              focus={selected ? { lat: selected.lat, lng: selected.lng } : null}
              selectedId={selectedId}
              onSelect={(id) => id && setSelectedId(id)}
              autoRotate={false}
              zoom={4.4}
              label="An interactive globe of every place in the archive. The list beside it holds the same places."
              className="absolute inset-0"
            />
          ) : (
            <FlatMap pins={pins} selectedId={selectedId} onSelect={setSelectedId} />
          )}
          <div className="pointer-events-none absolute bottom-4 left-4 flex gap-4 rounded-full bg-night-deep/80 px-4 py-2 text-xs text-snow/80">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber shadow-[0_0_10px_#F2A541]" aria-hidden /> Been
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-lichen" aria-hidden /> Still open
            </span>
            <span className="flex items-center gap-2">
              <span className="h-px w-4 bg-amber/80" aria-hidden /> The route so far
            </span>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-8">
        <div aria-live="polite" className="min-h-[14rem] rounded-[1.25rem] border border-night-line bg-night-raised/60 p-6">
          {selected ? (
            <PlacePanel pin={selected} />
          ) : (
            <p className="text-mist">Pick a place on the globe or in the list below.</p>
          )}
        </div>

        <PlaceList title="Been" pins={been} selectedId={selectedId} onSelect={setSelectedId} />
        <PlaceList title="Still open" pins={open} selectedId={selectedId} onSelect={setSelectedId} />
      </aside>
    </div>
  );
}

function PlacePanel({ pin }: { pin: AtlasPin }) {
  const been = pin.status === "BEEN";
  return (
    <div key={pin.id} className="animate-rise">
      <p className={cx("text-sm", been ? "text-amber" : "text-lichen")}>{STATUS_LABEL[pin.status]}</p>
      <h2 className="display mt-1 text-4xl">{pin.name}</h2>
      <p className="text-mist">{pin.country}</p>
      {pin.image && (
        <Photo src={pin.image} alt={pin.name} sizes="24rem" className="mt-5 aspect-[16/10] rounded-xl" />
      )}
      {pin.reason && <p className="mt-5 font-serif text-lg italic leading-snug text-snow/85">“{pin.reason}”</p>}
      {pin.trips.length > 0 && (
        <ul className="mt-5 space-y-2">
          {pin.trips.map((t) => (
            <li key={t.slug}>
              <Link href={`/trips/${t.slug}`} className="group flex items-baseline justify-between gap-4">
                <span className="text-snow group-hover:text-amber">{t.title}</span>
                <span className="shrink-0 text-sm text-mist">{tripDates(t)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PlaceList({
  title,
  pins,
  selectedId,
  onSelect,
}: {
  title: string;
  pins: AtlasPin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (pins.length === 0) return null;
  return (
    <section>
      <h3 className="text-sm text-mist">
        {title} <span className="text-mist/60">({pins.length})</span>
      </h3>
      <ul className="mt-2 divide-y divide-night-line border-y border-night-line">
        {pins.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onSelect(p.id)}
              aria-pressed={p.id === selectedId}
              className={cx(
                "flex w-full items-center gap-3 py-2.5 text-left transition-colors",
                p.id === selectedId ? "text-amber" : "text-snow hover:text-amber"
              )}
            >
              <span
                aria-hidden
                className={cx(
                  "h-2.5 w-2.5 shrink-0 rounded-full",
                  p.status === "BEEN" ? "bg-amber" : "border-2 border-lichen"
                )}
              />
              <span className="flex-1">{p.name}</span>
              <span className="text-sm text-mist">{p.country}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
