import Image from "next/image";
import { cx } from "@/lib/cx";

/**
 * A full-bleed nature photograph with a dark scrim, and content sitting on top
 * in light type. This replaces the flat parchment / flat green bands: the site
 * is wallpapered with landscape photography, never with a flat colour.
 */
const SCRIMS = {
  /** Even veil — text anywhere on the photo stays legible. */
  even: (
    <>
      <div className="absolute inset-0 bg-[#0e1410]/55" aria-hidden />
      <div
        className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0e1410]/85 via-[#0e1410]/20 to-transparent"
        aria-hidden
      />
    </>
  ),
  /** Deep veil — for word-heavy passages that need the most quiet. */
  deep: (
    <>
      <div className="absolute inset-0 bg-[#0e1410]/72" aria-hidden />
      <div
        className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0e1410]/80 to-transparent"
        aria-hidden
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0e1410]/80 to-transparent"
        aria-hidden
      />
    </>
  ),
} as const;

export function NatureSection({
  src,
  alt,
  scrim = "even",
  priority = false,
  className,
  innerClassName,
  children,
}: {
  src: string;
  alt: string;
  scrim?: keyof typeof SCRIMS;
  priority?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cx("relative isolate overflow-hidden", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="100vw"
        quality={80}
        priority={priority}
        className="object-cover"
      />
      {SCRIMS[scrim]}
      <div className={cx("relative", innerClassName)}>{children}</div>
    </section>
  );
}