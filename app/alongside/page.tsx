import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPeople } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";

export const metadata: Metadata = { title: "Alongside — the people" };

export const dynamic = "force-dynamic";

export default async function AlongsidePage() {
  const people = await getPeople();
  return (
    <NaturePage src={NATURE.eveningWalk} alt="An evening walk under a warm horizon">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">ALONGSIDE</p>
          <h1 className="display mt-4 max-w-3xl text-display text-paper">The people the journeys come back to</h1>
          <p className="mt-6 max-w-measure text-paper/75">
            Not a social grid — just the handful of people who kept showing up.
          </p>
        </Reveal>
      </header>

      <div className="mx-auto max-w-page px-4 pb-28 sm:px-6">
        {people.length === 0 ? (
          <p className="text-meta uppercase text-paper/60">No one written down yet.</p>
        ) : (
          <ul className="grid gap-px overflow-hidden bg-paper/15 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((p, i) => (
              <li key={p.id}>
                <Reveal delay={Math.min(i * 60, 240)}>
                  <Link href={`/alongside/${p.slug}`} className="group block h-full bg-[#0e1410]/80 p-8 backdrop-blur-sm transition-colors hover:bg-[#0e1410]/95">
                    {p.photo_url ? (
                      <div className="relative mb-6 aspect-square w-24 overflow-hidden rounded-full bg-forest-deep/60">
                        <Image src={p.photo_url} alt={p.name} fill className="object-cover" sizes="6rem" loading="lazy" />
                      </div>
                    ) : (
                      <div className="mb-6 flex aspect-square w-24 items-center justify-center rounded-full bg-forest-deep/60">
                        <span className="font-serif text-3xl text-paper">{p.name.charAt(0)}</span>
                      </div>
                    )}
                    <h2 className="font-serif text-3xl text-paper transition-colors group-hover:text-ochre-bright">{p.name}</h2>
                    <p className="mt-2 text-meta-sm uppercase text-forest-mist">
                      {p.trips.length} JOURNEY{p.trips.length === 1 ? "" : "S"}
                    </p>
                    {p.notes && <p className="mt-4 max-w-xs font-serif italic text-paper/75">{p.notes}</p>}
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </NaturePage>
  );
}