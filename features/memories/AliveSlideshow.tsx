"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { fullBleed } from "@/components/media/MediaBackdrop";

export type AliveSlide = {
  id: string;
  url: string;
  caption: string | null;
  tripTitle?: string | null;
  tripSlug?: string | null;
};

const HOLD_MS = 5200;

/**
 * The Alive band — the most photographic surface in the archive. One frame at
 * a time, crossfading, each held long enough to actually be seen. Pauses on
 * hover and when the tab is hidden; under prefers-reduced-motion it becomes
 * a single still — intentional, not broken.
 */
export function AliveSlideshow({ slides }: { slides: AliveSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const hidden = useRef(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const vis = () => {
      hidden.current = document.hidden;
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  useEffect(() => {
    if (reduced || paused || slides.length < 2) return;
    const t = window.setInterval(() => {
      if (!hidden.current) setIndex((i) => (i + 1) % slides.length);
    }, HOLD_MS);
    return () => window.clearInterval(t);
  }, [paused, reduced, slides.length]);

  if (slides.length === 0) return null;
  const current = slides[Math.min(index, slides.length - 1)];

  return (
    <section
      className="relative h-[68svh] min-h-[24rem] w-full overflow-hidden bg-forest-deep"
      aria-label="Marked alive — moments that felt the most"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={cx(
            "absolute inset-0 transition-opacity duration-[1600ms] ease-drift",
            i === index ? "opacity-100" : "opacity-0"
          )}
          aria-hidden={i !== index}
        >
          <Image
            src={fullBleed(s.url)}
            alt={s.caption ?? "A moment marked alive"}
            fill
            priority={i === 0}
            quality={85}
            sizes="100vw"
            className={cx("object-cover", !reduced && "ken-burns")}
          />
        </div>
      ))}

      {/* scrim sized to exactly where text sits — never over the whole frame */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-forest-deep/95 via-forest-deep/55 to-transparent"
        aria-hidden
      />

      <figcaption className="absolute inset-x-0 bottom-0 mx-auto flex max-w-page flex-col gap-3 px-4 pb-8 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <p className="max-w-xl font-serif text-xl italic leading-snug text-paper drop-shadow-md sm:text-2xl">
          {current.caption ?? "Alive."}
        </p>
        {current.tripSlug && (
          <Link
            href={`/trips/${current.tripSlug}`}
            className="shrink-0 text-meta-sm uppercase tracking-meta text-paper/70 transition-colors hover:text-ochre-bright"
          >
            FROM {current.tripTitle} →
          </Link>
        )}
      </figcaption>

      {/* frame indicator — one small pin per slide */}
      {slides.length > 1 && (
        <div className="absolute right-4 top-4 flex gap-1.5 sm:right-6" role="tablist" aria-label="Slides">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Frame ${i + 1}`}
              onClick={() => setIndex(i)}
              className={cx(
                "h-1.5 rounded-full transition-all duration-500",
                i === index ? "w-6 bg-ochre-bright" : "w-1.5 bg-paper/40 hover:bg-paper/70"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
