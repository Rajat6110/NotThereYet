"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";

/**
 * A full-bleed photographic or filmic background — the "rich" layer of the
 * site. Never an animated GIF (256 colours, terrible size/quality ratio):
 *
 *   · stills are requested from source at up to 2400px and served by
 *     next/image as responsive AVIF/WebP;
 *   · when a real loop exists (an owner-uploaded .mp4/.webm), it plays as a
 *     muted, looping, playsinline <video> with the still as its poster —
 *     so there is never a blank flash before the film loads;
 *   · motion is skipped entirely under prefers-reduced-motion, leaving the
 *     poster frame as a deliberate, intentional photograph.
 */
function useAllowMotion() {
  const [allow, setAllow] = useState(false);
  useEffect(() => {
    setAllow(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return allow;
}

/** Full-bleed sources get the long edge they actually need at the source. */
export function fullBleed(src: string) {
  if (src.includes("images.unsplash.com")) {
    return src.includes("w=")
      ? src.replace(/w=\d+/, "w=2400")
      : `${src}&w=2400`;
  }
  return src;
}

export function MediaBackdrop({
  src,
  alt,
  videoSrc,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  /** A real looping film (.mp4/.webm), shown only when motion is welcome. */
  videoSrc?: string | null;
  priority?: boolean;
  className?: string;
}) {
  const allowMotion = useAllowMotion();
  const showFilm = Boolean(videoSrc && allowMotion);

  return (
    <div className={cx("absolute inset-0 overflow-hidden bg-forest-deep", className)}>
      {/* Poster / still — always present, always the fallback. */}
      <Image
        src={fullBleed(src)}
        alt={alt}
        fill
        priority={priority}
        quality={85}
        sizes="100vw"
        className={cx("object-cover", allowMotion && "ken-burns")}
      />
      {showFilm && videoSrc && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={videoSrc}
          poster=""
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
        />
      )}
    </div>
  );
}
