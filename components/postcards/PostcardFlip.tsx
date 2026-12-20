"use client";

import { useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { cx } from "@/lib/cx";
import { fullDate } from "@/lib/dates";
import type { Postcard } from "@/lib/archive/types";

/** A postcard you turn over: the picture on the front, the message on the back. */
export function PostcardFlip({ card }: { card: Postcard }) {
  const [flipped, setFlipped] = useState(false);
  const place = card.place ? `${card.place.name}, ${card.place.country}` : "Somewhere";

  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={`Postcard from ${place}. ${flipped ? "Showing the message" : "Showing the front"}. Turn it over.`}
      className={cx("flip group block aspect-[3/2] w-full text-left", flipped && "is-flipped")}
    >
      <div className="flip-inner">
        {/* front */}
        <div className="flip-face overflow-hidden rounded-[1rem] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
          {card.image ? (
            <Photo src={card.image} alt="" sizes="(min-width: 768px) 44vw, 92vw" className="h-full w-full" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#16294a,#0b1422_60%)]">
              <span className="font-shout text-[clamp(2.5rem,6vw,4.5rem)] uppercase tracking-wide text-snow/90">
                {card.place?.name ?? "Somewhere"}
              </span>
            </div>
          )}
          <span className="absolute bottom-4 left-4 rounded-full bg-night-deep/80 px-3 py-1 text-sm text-snow/90">
            Greetings from {card.place?.name ?? "somewhere"}
          </span>
          <span className="absolute right-4 top-4 rounded-full bg-night-deep/80 px-3 py-1 text-xs text-snow/80 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            Turn over
          </span>
        </div>
        {/* back */}
        <div className="flip-face flip-back grid grid-cols-[1.4fr_1fr] gap-6 rounded-[1rem] bg-[#ece6d8] p-6 text-[#1f2a37] sm:p-8">
          <p className="self-center font-serif text-[clamp(1.5rem,3vw,2.4rem)] italic leading-tight">“{card.message}”</p>
          <div className="flex flex-col justify-between border-l border-[#1f2a37]/20 pl-5">
            <div className="ml-auto flex h-16 w-14 items-center justify-center border-2 border-dashed border-[#b9741a] text-center text-[0.6rem] leading-tight text-[#b9741a]">
              not there yet
            </div>
            <div className="space-y-2 text-sm">
              <p className="border-b border-[#1f2a37]/25 pb-1">{place}</p>
              <p className="border-b border-[#1f2a37]/25 pb-1">{fullDate(card.date)}</p>
              <p className="border-b border-[#1f2a37]/25 pb-1">To whoever reads this later</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
