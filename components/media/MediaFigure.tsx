import Image from "next/image";
import { cx } from "@/lib/cx";

/**
 * A frame around a photograph. Photography is the interface here, so the
 * figure is deliberately bare — the image breathes, nothing competes with it.
 */
export function MediaFigure({
  src,
  alt,
  caption,
  className,
  ratio = "aspect-[4/3]",
  priority = false,
  sizes = "(min-width: 72rem) 46rem, 92vw",
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  ratio?: string;
  priority?: boolean;
  sizes?: string;
}) {
  // Legacy demo rows were seeded without a width cap; the optimizer would
  // download Unsplash originals (multi-MB) before resizing. Cap at source.
  const sized =
    src.includes("images.unsplash.com") && !src.includes("w=")
      ? `${src}&w=1600`
      : src;

  return (
    <figure className={cx("group frame-hover", className)}>
      <div
        className={cx(
          "relative overflow-hidden bg-paper-c",
          ratio,
        )}
      >
        <Image
          src={sized}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="frame-zoom-target object-cover"
          loading={priority ? "eager" : "lazy"}
          placeholder="blur"
          blurDataURL="data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Crect width='100%25' height='100%25' fill='%23D9D1C0'/%3E%3C/svg%3E"
        />
      </div>
      {caption && (
        <figcaption className="mt-3 flex items-start justify-between gap-4">
          <span className="font-serif italic text-ink/70">{caption}</span>
          <span
            className="h-2 w-2 shrink-0 rounded-full border border-ochre/50 transition-transform duration-500 ease-drift group-hover:scale-125 group-hover:border-ochre"
            aria-hidden
          />
        </figcaption>
      )}
    </figure>
  );
}