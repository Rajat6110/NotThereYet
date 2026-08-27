import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "About this archive" };

export default function AboutPage() {
  return (
    <div className="bg-paper paper-grain">
      <section className="mx-auto max-w-page px-4 pt-20 pb-28 sm:px-6">
        <Reveal>
          <p className="eyebrow text-moss">ABOUT</p>
          <h1 className="display mt-4 max-w-4xl text-display text-forest">
            A small record of a much bigger world.
          </h1>
          <div className="mt-10 max-w-measure space-y-6 text-lead text-ink/85">
            <p>
              This is one person&rsquo;s travel archive and diary — places, trips, photographs,
              the people alongside, and a few short messages to the future. Nothing more than that.
            </p>
            <p>
              It has no favourites lists, no ratings, no rankings, no booking. Some entries are just
              a place, some dates, and a folder of photos. That counts.
            </p>
            <p className="font-serif italic">
              Capture first. Organise later. Write only if you want to.
            </p>
            <p>
              The name means what it says: there are still places the owner hasn&rsquo;t seen —
              and the owner is still figuring out who they are and where they&rsquo;re going.
            </p>
          </div>
          <Link
            href="/admin/login"
            className="mt-12 inline-block text-meta-sm uppercase text-moss transition-colors hover:text-ochre"
          >
            THE STUDIO →
          </Link>
        </Reveal>
      </section>
    </div>
  );
}