import type { Metadata } from "next";
import Image from "next/image";
import { getPostcards } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { fullDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Postcards — notes to the future" };

export const dynamic = "force-dynamic";

export default async function PostcardsPage() {
  const postcards = await getPostcards();

  return (
    <div className="bg-paper paper-grain">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <Reveal>
          <p className="eyebrow text-moss">POSTCARDS</p>
          <h1 className="display mt-4 max-w-3xl text-display text-forest">Short messages to the future</h1>
          <p className="mt-6 max-w-measure text-ink/70">
            Mailed from somewhere, to whoever reads it later. One line is enough.
          </p>
        </Reveal>
      </header>

      <div className="mx-auto max-w-page px-4 pb-28 sm:px-6">
        {postcards.length === 0 ? (
          <p className="mt-8 text-meta uppercase text-ink/50">No postcards sent forward yet.</p>
        ) : (
          <div className="grid gap-px overflow-hidden bg-paper-line md:grid-cols-2">
            {postcards.map((c, i) => (
              <Reveal key={c.id} delay={Math.min(i * 60, 240)}>
                <article className="flex h-full flex-col justify-between gap-10 bg-paper-b p-10">
                  <div>
                    {c.media && (
                      <div className="relative mb-8 aspect-[16/10] overflow-hidden bg-paper-c">
                        <Image src={c.media.public_url} alt={c.message} fill sizes="(min-width: 72rem) 30rem, 92vw" className="object-cover" loading="lazy" />
                      </div>
                    )}
                    <p className="font-serif text-3xl italic leading-snug text-forest">{c.message}</p>
                  </div>
                  <footer className="flex flex-wrap items-baseline justify-between gap-4">
                    <p className="text-meta-sm uppercase tracking-hair text-ochre">
                      {c.location ? `${c.location.name.toUpperCase()} · ${c.location.country.toUpperCase()}` : "FROM SOMEWHERE"}
                    </p>
                    <p className="text-meta-sm uppercase text-ink/45">{fullDate(c.date)}</p>
                  </footer>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}