import { Reveal } from "@/components/ui/Reveal";
import Link from "next/link";

/** A quiet chapter heading used across the archive's editorial pages. */
export function SectionHeading({
  eyebrow,
  children,
  moreHref,
  moreLabel,
  dark = false,
  className,
}: {
  eyebrow: string;
  children: React.ReactNode;
  moreHref?: string;
  moreLabel?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={`flex flex-wrap items-end justify-between gap-6 ${className ?? ""}`}>
      <div className="max-w-measure">
        <p className={`eyebrow ${dark ? "text-forest-mist" : "text-moss"}`}>{eyebrow}</p>
        <h2
          className={`display mt-3 text-chapter ${dark ? "text-paper" : "text-forest"}`}
        >
          {children}
        </h2>
      </div>
      {moreHref && moreLabel && (
        <Link
          href={moreHref}
          className={`text-meta-sm uppercase transition-colors ${
            dark ? "text-forest-mist hover:text-ochre-bright" : "text-moss hover:text-ochre"
          }`}
        >
          {moreLabel} →
        </Link>
      )}
    </Reveal>
  );
}