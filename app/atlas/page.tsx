import type { Metadata } from "next";
import Link from "next/link";
import { getDestinations } from "@/lib/queries";
import { PlaceMap } from "@/components/atlas/PlaceMap";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "The Atlas" };

export const dynamic = "force-dynamic";

export default async function AtlasPage() {
  const destinations = await getDestinations();
  const places = destinations.map((d) => ({
    id: d.id,
    name: d.location.name,
    country: d.location.country,
    lat: d.location.latitude,
    lng: d.location.longitude,
    status: d.status,
    reason: d.reason,
    image: d.cover_image,
  }));

  return (
    <div className="bg-paper paper-grain">
      <header className="mx-auto max-w-page px-4 pt-16 pb-10 sm:px-6">
        <Reveal>
          <p className="eyebrow text-moss">A PERSONAL ATLAS</p>
          <h1 className="display mt-4 text-display text-forest">
            The map of what has been<span className="text-ochre">,</span>
            <br className="hidden sm:block" /> and what is still open.
          </h1>
          <p className="mt-6 max-w-measure font-serif text-lead italic text-ink/75">
            Solid places are chapters — already visited, already kept. The outlined
            ones are still out there, waiting.
          </p>
        </Reveal>
      </header>

      <section className="bg-forest-deep pb-16 pt-4">
        <div className="mx-auto max-w-page px-4 sm:px-6">
          <PlaceMap places={places} />
          <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-3 text-meta-sm uppercase text-forest-mist">
            <span className="flex items-center gap-3">
              <span className="inline-block h-3 w-3 rounded-full bg-ochre-bright" aria-hidden />
              BEEN — a solid chapter
            </span>
            <span className="flex items-center gap-3">
              <span className="inline-block h-3 w-3 rounded-full border border-dashed border-ochre-bright" aria-hidden />
              NEXT — still an open ring
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-20 sm:px-6">
        <div className="grid gap-px overflow-hidden bg-paper-line md:grid-cols-2">
          <Reveal>
            <Link href="/atlas/been" className="group block bg-paper-b p-10 transition-colors hover:bg-paper-c">
              <p className="eyebrow text-moss">BEEN</p>
              <h2 className="display mt-3 text-chapter text-forest group-hover:text-ochre">Places that happened</h2>
              <p className="mt-4 max-w-sm text-ink/70">
                Each one a chapter: the first visit, the most recent one, and the trips that belong to it.
              </p>
              <p className="mt-6 text-meta-sm uppercase text-moss">OPEN THE CHAPTERS →</p>
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <Link href="/atlas/next" className="group block bg-paper-b p-10 transition-colors hover:bg-paper-c">
              <p className="eyebrow text-moss">NEXT</p>
              <h2 className="display mt-3 text-chapter text-forest group-hover:text-ochre">Places still waiting</h2>
              <p className="mt-4 max-w-sm text-ink/70">
                Not a bucket list — a set of directions the owner keeps coming back to.
              </p>
              <p className="mt-6 text-meta-sm uppercase text-moss">OPEN THE LIST →</p>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}