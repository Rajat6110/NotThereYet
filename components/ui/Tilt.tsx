"use client";

import { useRef } from "react";
import { cx } from "@/lib/cx";

/**
 * Leans its content toward the pointer in 3D, with a light sheen that
 * follows the cursor. Only reacts to a real mouse/pen — never on touch,
 * never under reduced motion (CSS media query in the transition).
 */
export function Tilt({
  children,
  className,
  max = 7,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = el.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      node.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
      node.style.setProperty("--sheen-x", `${px * 100}%`);
      node.style.setProperty("--sheen-y", `${py * 100}%`);
      node.style.setProperty("--sheen-o", "1");
    });
  };

  const onLeave = () => {
    const node = el.current;
    if (!node) return;
    cancelAnimationFrame(raf.current);
    node.style.transform = "";
    node.style.setProperty("--sheen-o", "0");
  };

  return (
    <div
      ref={el}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cx("relative transition-transform duration-500 ease-out will-change-transform [transform-style:preserve-3d]", className)}
    >
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
        style={{
          opacity: "var(--sheen-o, 0)",
          background:
            "radial-gradient(circle at var(--sheen-x, 50%) var(--sheen-y, 50%), rgba(255,255,255,0.16), transparent 55%)",
        }}
      />
    </div>
  );
}
