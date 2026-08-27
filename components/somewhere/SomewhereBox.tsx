"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { fullBleed } from "@/components/media/MediaBackdrop";
import { DESTINATION_STATUS_LABEL, LEARNING_CATEGORY_LABEL } from "@/types";
import type { SomewhereItem } from "@/types";

/**
 * TAKE ME SOMEWHERE. The transition is the moment: the paper slides away,
 * the forest settles in, and something from the archive surfaces slowly —
 * the way opening an old box feels.
 */
export function SomewhereBox() {
  const [state, setState] = useState<"idle" | "opening" | "revealed">("idle");
  const [item, setItem] = useState<SomewhereItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const open = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setState("opening");
    try {
      const res = await fetch("/api/somewhere", { cache: "no-store" });
      if (!res.ok) throw new Error("The box came back empty.");
      const data = (await res.json()) as SomewhereItem;
      // Let the transition breathe before the reveal.
      window.setTimeout(() => {
        setItem(data);
        setState("revealed");
        busy.current = false;
      }, 900);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The box came back empty.");
      setState("idle");
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setItem(null);
        setState("idle");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const again = () => {
    setItem(null);
    setState("idle");
    window.setTimeout(open, 60);
  };

  return (
    <div className="relative min-h-[22rem] overflow-hidden">
      {/* The button — the paper state */}
      <div
        className={cx(
          "flex min-h-[22rem] items-center justify-center transition-all duration-700 ease-drift",
          state !== "idle" && "pointer-events-none scale-[0.985] opacity-0"
        )}
      >
        <button
          type="button"
          onClick={open}
          className="border border-forest/30 bg-transparent px-10 py-5 text-meta uppercase tracking-meta text-forest transition-colors hover:border-ochre hover:text-ochre"
        >
          Take me somewhere
        </button>
      </div>

      {/* The transition + reveal — now full-screen: the forest floods the
          viewport and what the archive surfaces sits on its own photograph,
          full-bleed and graded, the way opening an old box feels. */}
      <div
        aria-live="polite"
        className={cx(
          "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-forest-deep transition-opacity duration-700 ease-drift",
          state === "idle" ? "pointer-events-none opacity-0" : "opacity-100"
        )}
      >
        <div className="w-full max-w-3xl px-6 py-14 text-center">
          {state === "opening" && <p className="text-meta-sm uppercase tracking-meta text-forest-mist">…</p>}

          {state === "revealed" && item && (
            <div key={item.id} className="animate-slow-bloom">
              <ItemView item={item} onClose={again} />
            </div>
          )}

          {error && (
            <div>
              <p className="font-serif text-2xl italic text-paper">{error}</p>
              <button
                type="button"
                onClick={again}
                className="mt-8 border border-ochre-bright/50 px-8 py-3 text-meta uppercase tracking-meta text-ochre-bright transition-colors hover:bg-ochre-bright/10"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
function ItemView({ item, onClose }: { item: SomewhereItem; onClose: () => void }) {
  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      className="mt-10 border-b border-ochre-bright/60 pb-0.5 text-meta-sm uppercase tracking-meta text-ochre-bright transition-colors hover:text-paper"
    >
      Another →
    </button>
  );

  if (item.kind === "trip") {
    return (
      <div>
        <p className="eyebrow text-ochre-bright">A JOURNEY · {item.year}</p>
        <h2 className="display mt-4 text-chapter text-paper">{item.title}</h2>
        <p className="mt-2 text-meta uppercase text-forest-mist">{item.place}</p>
        {item.image && (
          <div className="relative mx-auto mt-8 aspect-[16/9] max-w-2xl overflow-hidden bg-forest">
            <Image src={fullBleed(item.image)} alt={item.title} fill sizes="(min-width: 72rem) 42rem, 92vw" className="object-cover" />
          </div>
        )}
        {item.line && <p className="mx-auto mt-6 max-w-measure font-serif italic text-paper/85">{item.line}</p>}
        <p className="mt-6">
          <Link href={`/trips/${item.slug}`} className="text-meta uppercase tracking-meta text-paper/70 hover:text-ochre-bright">
            OPEN THE CHAPTER →
          </Link>
        </p>
        {closeButton}
      </div>
    );
  }

  if (item.kind === "photo") {
    return (
      <div>
        <p className="eyebrow text-ochre-bright">A PHOTOGRAPH</p>
        <div className="relative mx-auto mt-6 aspect-[4/3] max-w-2xl overflow-hidden bg-forest">
          <Image src={fullBleed(item.image_url)} alt={item.caption ?? "A kept photograph"} fill sizes="(min-width: 72rem) 42rem, 92vw" className="object-cover" />
        </div>
        {item.caption && <p className="mx-auto mt-6 max-w-measure font-serif italic text-paper/85">{item.caption}</p>}
        {item.tripTitle && <p className="mt-3 text-meta-sm uppercase text-forest-mist">FROM {item.tripTitle}</p>}
        {closeButton}
      </div>
    );
  }

  if (item.kind === "postcard") {
    return (
      <div>
        <p className="eyebrow text-ochre-bright">A POSTCARD{item.date ? ` · ${item.date}` : ""}</p>
        <p className="mt-8 font-serif text-4xl italic leading-snug text-paper">“{item.message}”</p>
        {item.place && <p className="mt-4 text-meta uppercase tracking-hair text-forest-mist">{item.place}</p>}
        {item.image_url && (
          <div className="relative mx-auto mt-8 aspect-[16/10] max-w-xl overflow-hidden bg-forest">
            <Image src={fullBleed(item.image_url)} alt="Postcard photograph" fill sizes="(min-width: 72rem) 36rem, 92vw" className="object-cover" />
          </div>
        )}
        {closeButton}
      </div>
    );
  }

  if (item.kind === "memory") {
    return (
      <div>
        <p className="eyebrow text-ochre-bright">A MEMORY</p>
        <p className="mt-8 font-serif text-4xl italic leading-snug text-paper">“{item.content}”</p>
        {item.tripTitle && <p className="mt-4 text-meta-sm uppercase text-forest-mist">— {item.tripTitle}</p>}
        {closeButton}
      </div>
    );
  }

  if (item.kind === "learning") {
    return (
      <div>
        <p className="eyebrow text-ochre-bright">SOMETHING LEARNED</p>
        <p className="mt-8 font-serif text-4xl italic leading-snug text-paper">“{item.content}”</p>
        <p className="mt-4 text-meta-sm uppercase text-forest-mist">{LEARNING_CATEGORY_LABEL[item.category]}</p>
        {closeButton}
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow text-ochre-bright">{DESTINATION_STATUS_LABEL[item.status]}</p>
      <h2 className="display mt-4 text-chapter text-paper">{item.name}</h2>
      <p className="mt-2 text-meta uppercase text-forest-mist">{item.country}</p>
      {item.reason && <p className="mx-auto mt-6 max-w-measure font-serif italic text-paper/85">— {item.reason}</p>}
      {closeButton}
    </div>
  );
}
}