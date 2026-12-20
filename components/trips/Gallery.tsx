"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { cx } from "@/lib/cx";
import type { Photo as PhotoT } from "@/lib/archive/types";

/**
 * A journey's photographs in a loose, varied grid. Any frame opens the
 * viewer: arrow keys or swipes move between frames, Escape closes it.
 */
export function Gallery({ items, title }: { items: PhotoT[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => {
    setIndex(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (index === null) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, close, step]);

  const current = index === null ? null : items[index];

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-6">
        {items.map((m, i) => {
          // A rhythm of wide and tall frames instead of a uniform grid.
          const pattern = i % 5;
          const span =
            pattern === 0
              ? "col-span-2 md:col-span-4 aspect-[16/10]"
              : pattern === 1
                ? "col-span-2 md:col-span-2 aspect-[4/5] md:aspect-auto"
                : "col-span-1 md:col-span-2 aspect-[4/5]";
          return (
            <li key={m.id} className={span}>
              <button
                type="button"
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setIndex(i);
                }}
                className="group relative block h-full w-full overflow-hidden rounded-xl"
                aria-label={`Open photograph ${i + 1} of ${items.length}${m.caption ? `: ${m.caption}` : ""}`}
              >
                {m.kind === "video" ? (
                  <video src={m.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <Photo
                    src={m.url}
                    alt={m.alt ?? ""}
                    sizes={pattern === 0 ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 30vw, 50vw"}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                )}
                {m.caption && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-night-deep/85 to-transparent p-4 pt-10 text-left font-serif text-[1.05rem] italic text-snow opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {m.caption}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {current && index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title}, photograph ${index + 1} of ${items.length}`}
          className="fixed inset-0 z-50 flex animate-fade flex-col bg-night-deep/97 [animation-duration:300ms]"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 text-sm text-mist sm:px-8">
            <span>
              {index + 1} of {items.length}
            </span>
            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              className="rounded-full border border-snow/20 px-4 py-1.5 text-snow hover:border-snow/60"
            >
              Close
            </button>
          </div>
          <div className="relative flex-1" onClick={close}>
            <div key={current.id} className="absolute inset-4 animate-fade [animation-duration:400ms] sm:inset-x-20" onClick={(e) => e.stopPropagation()}>
              {current.kind === "video" ? (
                <video src={current.url} controls autoPlay playsInline className="h-full w-full object-contain" />
              ) : (
                <Image src={current.url} alt={current.alt ?? ""} fill sizes="100vw" className="object-contain" />
              )}
            </div>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-night/80 text-2xl text-snow hover:bg-night sm:flex"
                  aria-label="Previous photograph"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-night/80 text-2xl text-snow hover:bg-night sm:flex"
                  aria-label="Next photograph"
                >
                  ›
                </button>
              </>
            )}
          </div>
          <p className={cx("min-h-[4.5rem] px-5 py-5 text-center font-serif text-xl italic text-snow/90")}>
            {current.caption ?? ""}
          </p>
        </div>
      )}
    </>
  );
}
