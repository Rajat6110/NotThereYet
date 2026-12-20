"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { GlobePin, GlobePoint } from "@/components/globe/geo";
import { STATUS_LABEL } from "@/lib/labels";

// three.js + the scene (~150 KB gzipped) load only when a globe is about
// to scroll into view — never as part of the page's first bytes.
const GlobeScene = dynamic(() => import("@/components/globe/GlobeScene"), { ssr: false });

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Globe({
  pins,
  route = [],
  focus = null,
  selectedId = null,
  onSelect,
  interactive = true,
  autoRotate = true,
  stars = false,
  zoom = 4.2,
  className,
  label,
}: {
  pins: GlobePin[];
  route?: GlobePoint[];
  focus?: GlobePoint | null;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  interactive?: boolean;
  autoRotate?: boolean;
  stars?: boolean;
  zoom?: number;
  className?: string;
  /** What the globe shows, for screen readers. */
  label: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState<GlobePin | null>(null);

  useEffect(() => {
    setWebgl(supportsWebGL());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Load when close, render frames only while actually visible.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const loadIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          loadIo.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    const visIo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    loadIo.observe(el);
    visIo.observe(el);
    return () => {
      loadIo.disconnect();
      visIo.disconnect();
    };
  }, []);

  return (
    <div ref={host} className={className ?? "relative"} role="img" aria-label={label}>
      {/* The poster sphere holds the space until the first frame — and stays
          as the globe on devices without WebGL. */}
      <div
        className={cx(
          "globe-poster absolute left-1/2 top-1/2 aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000",
          ready && webgl ? "opacity-0" : "opacity-100"
        )}
        aria-hidden
      />
      {webgl && near && (
        <div className={cx("absolute inset-0", ready && "globe-enter")}>
          <GlobeScene
            pins={pins}
            route={route}
            selectedId={selectedId}
            focus={focus}
            interactive={interactive}
            autoRotate={autoRotate}
            reducedMotion={reducedMotion}
            stars={stars}
            zoom={zoom}
            active={visible}
            onSelect={onSelect}
            onHover={setHovered}
            tooltipRef={tooltipRef}
            onReady={() => setReady(true)}
          />
        </div>
      )}
      <div
        ref={tooltipRef}
        className={cx(
          "pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full border border-snow/15 bg-night-deep/90 px-3 py-1.5 text-sm text-snow shadow-lg transition-opacity duration-200",
          hovered ? "opacity-100" : "opacity-0"
        )}
        aria-hidden
      >
        {hovered && (
          <>
            <span
              className={cx(
                "mr-2 inline-block h-2 w-2 rounded-full align-middle",
                hovered.status === "BEEN" ? "bg-amber" : "border border-lichen"
              )}
            />
            {hovered.name}
            <span className="ml-2 text-mist">{STATUS_LABEL[hovered.status as keyof typeof STATUS_LABEL]}</span>
          </>
        )}
      </div>
    </div>
  );
}
