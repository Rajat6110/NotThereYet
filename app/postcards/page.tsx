import type { Metadata } from "next";
import Image from "next/image";
import { getPostcards } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";
import { fullDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Postcards — notes to the future" };

export const dynamic = "force-dynamic";

export default async function PostcardsPage() {
  const postcards = await getPostcards();

  return (
    <NaturePage src={NATURE.openSky} alt="A wide sky over open land">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">POSTCARDS</p>
          <h1 className="display mt-4 max-w-3xl text-display text-paper">Short messages to the future</h1>
          <p className="mt-6 max-w-measure text-paper/75">
            Mailed from somewhere, to whoever reads it later. One line is enough.
          </p>
        </Reveal>
      </header>

      <div className="mx-auto max-w-page px-4 pb-28 sm:px-6">
        {postcards.length === 0 ? (
          <p className="mt-8 text-meta uppercase text-paper/60">No postcards sent forward yet.</p>
        ) : (
          <div className="grid gap-px overflow-hidden bg-paper/15 md:grid-cols-2">
            {postcards.map((c, i) => (
              <Reveal key={c.id} delay={Math.min(i * 60, 240)}>
                <article className="flex h-full flex-col justify-between gap-10 bg-[#0e1410]/80 p-10 backdrop-blur-sm">
                  <div>
                    {c.media && (
                      <div className="relative mb-8 aspect-[16/10] overflow-hidden bg-forest-deep/60">
                        <Image src={c.media.public_url} alt={c.message} fill sizes="(min-width: 72rem) 30rem, 92vw" className="object-cover" loading="lazy" />
                      </div>
                    )}
                    <p className="font-serif text-3xl italic leading-snug text-paper">{c.message}</p>
                  </div>
                  <footer className="flex flex-wrap items-baseline justify-between gap-4">
                    <p className="text-meta-sm uppercase tracking-hair text-ochre-bright">
                      {c.location ? `${c.location.name.toUpperCase()} · ${c.location.country.toUpperCase()}` : "FROM SOMEWHERE"}
                    </p>
                    <p className="text-meta-sm uppercase text-paper/55">{fullDate(c.date)}</p>
                  </footer>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </NaturePage>
  );
}