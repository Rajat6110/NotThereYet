import Image from "next/image";

/**
 * A page-scale nature backdrop: one landscape photograph behind the whole
 * page, heavily veiled so light editorial type always sits. The photo is
 * absolutely positioned over the full height of the page — one continuous
 * landscape per chapter, no flat colour anywhere.
 */
export function NaturePage({
  src,
  alt,
  children,
}: {
  src: string;
  alt: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate">
      <div className="absolute inset-0 -z-10 overflow-hidden bg-[#0e1410]" aria-hidden>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="100vw"
          quality={80}
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#0e1410]/68" aria-hidden />
        <div
          className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#0e1410]/85 to-transparent"
          aria-hidden
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0e1410]/85 to-transparent"
          aria-hidden
        />
      </div>
      {children}
    </div>
  );
}