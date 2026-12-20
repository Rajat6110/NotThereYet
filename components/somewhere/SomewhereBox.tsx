"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { cx } from "@/lib/cx";
import { CATEGORY_LABEL, STATUS_LABEL } from "@/lib/labels";
import type { SomewhereItem } from "@/types";

/**
 * Take me somewhere: a small box whose lid lifts in 3D, and one random
 * thing from the archive rising out of it.
 */
export function SomewhereBox() {
  const [state, setState] = useState<"closed" | "opening" | "open">("closed");
  const [item, setItem] = useState<SomewhereItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const open = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setState("opening");
    try {
      const qs = item ? `?not=${encodeURIComponent(item.id)}` : "";
      const [res] = await Promise.all([
        fetch(`/api/somewhere${qs}`, { cache: "no-store" }),
        new Promise((r) => setTimeout(r, 650)), // let the lid finish lifting
      ]);
      if (!res.ok) throw new Error();
      setItem((await res.json()) as SomewhereItem);
      setState("open");
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch {
      setError("The box didn't open. Check your connection and try again.");
      setState("closed");
    } finally {
      busy.current = false;
    }
  }, [item]);

  return (
    <div className="flex flex-col items-center">
      <div className={cx("box-scene relative h-40 w-56", state !== "closed" && "is-open")} aria-hidden>
        <div className="box-glow absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(242,165,65,0.45),transparent_65%)]" />
        {/* body */}
        <div className="absolute inset-x-0 bottom-0 h-28 rounded-b-lg border border-amber/30 bg-[linear-gradient(180deg,#1b2b44,#101b2d)] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]">
          <div className="absolute inset-x-6 top-1/2 h-px bg-amber/25" />
        </div>
        {/* lid */}
        <div className="box-lid absolute inset-x-[-6px] top-6 h-8 rounded-md border border-amber/40 bg-[linear-gradient(180deg,#233a5c,#172a45)]">
          <span className="absolute left-1/2 top-1/2 h-1.5 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber/60" />
        </div>
      </div>

      <button
        type="button"
        onClick={open}
        disabled={state === "opening"}
        className="mt-10 rounded-full bg-amber px-7 py-3 font-medium text-night transition-colors hover:bg-amber-soft disabled:opacity-60"
      >
        {state === "opening" ? "Opening…" : item ? "Open it again" : "Take me somewhere"}
      </button>
      {error && (
        <p role="alert" className="mt-4 text-amber">
          {error}
        </p>
      )}

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="mt-14 w-full max-w-2xl outline-none">
        {state === "open" && item && (
          <div key={item.id} className="animate-rise text-center">
            <ItemView item={item} />
          </div>
        )}
      </div>
    </div>
  );
}

function ItemView({ item }: { item: SomewhereItem }) {
  switch (item.kind) {
    case "trip":
      return (
        <>
          <p className="text-amber">A journey, {item.year}</p>
          <h2 className="display mt-2 text-5xl">{item.title}</h2>
          <p className="mt-1 text-mist">{item.place}</p>
          {item.image && <Photo src={item.image} alt={item.title} sizes="42rem" className="mt-8 aspect-[16/9] rounded-xl" />}
          {item.line && <p className="mx-auto mt-6 max-w-xl font-serif text-xl italic text-snow/85">{item.line}</p>}
          <Link href={`/trips/${item.slug}`} className="text-link mt-6 inline-block">
            Open this journey
          </Link>
        </>
      );
    case "photo":
      return (
        <>
          <p className="text-amber">A photograph</p>
          <Photo src={item.image_url} alt={item.caption ?? "A kept photograph"} sizes="42rem" className="mt-6 aspect-[4/3] rounded-xl" />
          {item.caption && <p className="mt-6 font-serif text-2xl italic">{item.caption}</p>}
          {item.tripSlug && (
            <Link href={`/trips/${item.tripSlug}`} className="text-link mt-3 inline-block text-mist">
              From {item.tripTitle}
            </Link>
          )}
        </>
      );
    case "postcard":
      return (
        <>
          <p className="text-amber">A postcard, {item.date}</p>
          <p className="mt-6 font-serif text-5xl italic leading-tight">“{item.message}”</p>
          {item.place && <p className="mt-4 text-mist">{item.place}</p>}
        </>
      );
    case "memory":
      return (
        <>
          <p className="text-amber">A memory</p>
          <p className="mt-6 font-serif text-5xl italic leading-tight">“{item.content}”</p>
          {item.tripSlug && (
            <Link href={`/trips/${item.tripSlug}`} className="text-link mt-4 inline-block text-mist">
              {item.tripTitle}
            </Link>
          )}
        </>
      );
    case "learning":
      return (
        <>
          <p className="text-amber">Something learned, {CATEGORY_LABEL[item.category].toLowerCase()}</p>
          <p className="mt-6 font-serif text-5xl leading-tight">{item.content}</p>
        </>
      );
    case "place":
      return (
        <>
          <p className="text-lichen">{STATUS_LABEL[item.status]}</p>
          <h2 className="display mt-2 text-5xl">{item.name}</h2>
          <p className="mt-1 text-mist">{item.country}</p>
          {item.reason && <p className="mt-6 font-serif text-2xl italic text-snow/85">“{item.reason}”</p>}
        </>
      );
  }
}
