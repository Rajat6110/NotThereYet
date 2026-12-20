import Image from "next/image";
import { cx } from "@/lib/cx";

const BLUR =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='100%25' height='100%25' fill='%23111D30'/%3E%3C/svg%3E";

/**
 * A photograph in a fixed-ratio frame. Sized through the image loader, so
 * the browser downloads only the width the layout needs.
 */
export function Photo({
  src,
  alt,
  sizes,
  className,
  imgClassName,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  return (
    <div className={cx("relative overflow-hidden bg-night-raised", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        blurDataURL={BLUR}
        className={cx("object-cover", imgClassName)}
      />
    </div>
  );
}
