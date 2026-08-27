"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";

/**
 * The hero photograph. Routed through next/image (resized, AVIF/WebP,
 * preloaded) — never a raw <img>. Two layers of motion, both transform-only:
 *   · a slow ken-burns drift on the picture itself, so the frame feels alive;
 *   · a gentle scroll-zoom as the visitor passes into the archive.
 * Disabled entirely under prefers-reduced-motion.
 */
export function HeroZoom({
  src,
  alt,
  priority = true,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const onScroll = () => {
      raf = requestAnimationFrame(() => {
        const el = layer.current;
        if (!el) return;
        const progress = Math.min(window.scrollY / window.innerHeight, 0.9);
        el.style.transform = `translate3d(0, ${progress * 14}px, 0) scale(${1 + progress * 0.1})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!src) return <div className="absolute inset-0 bg-forest-deep" aria-hidden />;

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-forest-deep will-change-transform"
      ref={layer}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        quality={85}
        sizes="100vw"
        onLoad={() => setLoaded(true)}
        className={cx(
          "object-cover ken-burns",
          loaded ? "opacity-95" : "opacity-0"
        )}
        style={{ transition: "opacity 1.4s cubic-bezier(0.22,0.61,0.24,1)" }}
      />
      {/* colour grade: pull the frame toward forest so type always sits */}
      <div className="absolute inset-0 bg-forest-deep/35" aria-hidden />
    </div>
  );
}