"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { Photo } from "@/lib/archive/types";

const HOLD_MS = 5600;

/**
 * Moments marked alive, one at a time, crossfading. Pauses on hover, on
 * focus, when the tab is hidden and under reduced motion.
 */
export function AliveSlideshow({ slides }: { slides: Photo[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const hidden = useRef(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const vis = () => (hidden.current = document.hidden);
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
      className="relative h-[72svh] min-h-[26rem] overflow-hidden rounded-[1.5rem] bg-night-raised"
      aria-roledescription="carousel"
      aria-label="Moments marked alive"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        // Only the current and next frames are mounted: nothing downloads early.
        (i === index || i === (index + 1) % slides.length) && (
          <div
            key={s.id}
            className={cx("absolute inset-0 transition-opacity duration-[1500ms]", i === index ? "opacity-100" : "opacity-0")}
            aria-hidden={i !== index}
          >
            <Image
              src={s.url}
              alt={s.alt ?? "A moment marked alive"}
              fill
              sizes="(min-width: 88rem) 84rem, 100vw"
              priority={i === 0}
              className="object-cover"
            />
          </div>
        )
      ))}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-night-deep/95 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <p key={current.id} className="max-w-xl animate-rise font-serif text-2xl italic leading-snug text-snow sm:text-3xl">
          {current.caption ?? "Alive."}
        </p>
        {current.tripSlug && (
          <Link href={`/trips/${current.tripSlug}`} className="text-link shrink-0 text-snow/85">
            From {current.tripTitle}
          </Link>
        )}
      </div>
      {slides.length > 1 && (
        <div className="absolute right-5 top-5 flex gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Show moment ${i + 1} of ${slides.length}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cx(
                "h-1.5 rounded-full transition-all duration-500",
                i === index ? "w-7 bg-amber" : "w-1.5 bg-snow/40 hover:bg-snow/80"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
