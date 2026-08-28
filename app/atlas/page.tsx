import type { Metadata } from "next";
import Link from "next/link";
import { getDestinations } from "@/lib/queries";
import { PlaceMap } from "@/components/atlas/PlaceMap";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";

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
    <NaturePage src={NATURE.nightPeaks} alt="Snow-covered mountains under a night sky">
      <header className="mx-auto max-w-page px-4 pt-16 pb-10 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">A PERSONAL ATLAS</p>
          <h1 className="display mt-4 text-display text-paper">
            The map of what has been<span className="text-ochre-bright">,</span>
            <br className="hidden sm:block" /> and what is still open.
          </h1>
          <p className="mt-6 max-w-measure font-serif text-lead italic text-paper/80">
            Solid places are chapters — already visited, already kept. The outlined
            ones are still out there, waiting.
          </p>
        </Reveal>
      </header>

      <section className="bg-[#0e1410]/55 py-10 backdrop-blur-sm">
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
        <div className="grid gap-px overflow-hidden bg-paper/15 md:grid-cols-2">
          <Reveal>
            <Link href="/atlas/been" className="group block bg-[#0e1410]/80 p-10 backdrop-blur-sm transition-colors hover:bg-[#0e1410]/95">
              <p className="eyebrow text-forest-mist">BEEN</p>
              <h2 className="display mt-3 text-chapter text-paper group-hover:text-ochre-bright">Places that happened</h2>
              <p className="mt-4 max-w-sm text-paper/75">
                Each one a chapter: the first visit, the most recent one, and the trips that belong to it.
              </p>
              <p className="mt-6 text-meta-sm uppercase text-forest-mist">OPEN THE CHAPTERS →</p>
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <Link href="/atlas/next" className="group block bg-[#0e1410]/80 p-10 backdrop-blur-sm transition-colors hover:bg-[#0e1410]/95">
              <p className="eyebrow text-forest-mist">NEXT</p>
              <h2 className="display mt-3 text-chapter text-paper group-hover:text-ochre-bright">Places still waiting</h2>
              <p className="mt-4 max-w-sm text-paper/75">
                Not a bucket list — a set of directions the owner keeps coming back to.
              </p>
              <p className="mt-6 text-meta-sm uppercase text-forest-mist">OPEN THE LIST →</p>
            </Link>
          </Reveal>
        </div>
      </section>
    </NaturePage>
  );
}