import Image from "next/image";
import { copyrightYear } from "@/lib/dates";
import { NATURE } from "@/lib/demo-images";

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden">
      {/* The sign-off sits on a photograph too — the last nature frame of every page. */}
      <Image
        src={NATURE.nightPeaks}
        alt=""
        fill
        sizes="100vw"
        quality={80}
        className="object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-[#0e1410]/70" aria-hidden />
      <div
        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0e1410]/80 to-transparent"
        aria-hidden
      />
      <div className="relative mx-auto flex max-w-page flex-col gap-6 px-4 py-14 text-paper sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-serif text-sm font-semibold tracking-hair">
            NOT THERE YET<span className="text-ochre">.</span>
          </p>
          <p className="mt-2 text-meta uppercase text-forest-mist">A personal archive.</p>
        </div>
        <p className="text-meta text-forest-mist">© {copyrightYear()} — Still going.</p>
      </div>
    </footer>
  );
}