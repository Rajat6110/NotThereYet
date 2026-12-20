import type { Metadata } from "next";
import Link from "next/link";
import { getArchive, beenChapters } from "@/lib/queries";
import { PageIntro } from "@/components/ui/PageIntro";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { tripDates, yearOf } from "@/lib/dates";
import { plural } from "@/lib/labels";

export const metadata: Metadata = { title: "Places that happened" };
export const dynamic = "force-dynamic";

export default async function BeenPage() {
  const chapters = beenChapters(await getArchive()).filter((c) => c.trips.length > 0);

  return (
    <>
      <PageIntro title="Places that happened" lead="Every place I've been, with the journeys that belong to it." />
      <div className="mx-auto max-w-wide space-y-24 px-5 pb-28 sm:px-8">
        {chapters.length === 0 && <p className="text-mist">No journeys published yet.</p>}
        {chapters.map((chapter, i) => {
          const cover = chapter.image ?? chapter.trips.at(-1)?.cover?.url ?? null;
          const first = chapter.trips[0];
          const last = chapter.trips.at(-1)!;
          return (
            <Reveal key={chapter.id} as="article">
              <div className={`grid items-center gap-8 md:grid-cols-2 md:gap-14 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                {cover ? (
                  <Photo src={cover} alt={chapter.place.name} sizes="(min-width: 768px) 46vw, 100vw" className="aspect-[4/3] rounded-[1.25rem]" />
                ) : (
                  <div className="aspect-[4/3] rounded-[1.25rem] bg-night-raised" />
                )}
                <div>
                  <p className="text-amber">
                    First visit {yearOf(first.start)}
                    {chapter.trips.length > 1 && `, most recent ${yearOf(last.start)}`}
                  </p>
                  <h2 className="display mt-2 text-[clamp(2.5rem,5vw,4rem)]">{chapter.place.name}</h2>
                  <p className="text-mist">
                    {[chapter.place.region, chapter.place.country].filter(Boolean).join(", ")}. {plural(chapter.trips.length, "journey")}.
                  </p>
                  {chapter.reason && <p className="mt-5 font-serif text-xl italic text-snow/85">“{chapter.reason}”</p>}
                  <ul className="mt-6 divide-y divide-night-line border-y border-night-line">
                    {chapter.trips.map((trip) => (
                      <li key={trip.id}>
                        <Link href={`/trips/${trip.slug}`} className="group flex items-baseline justify-between gap-6 py-3">
                          <span className="text-snow group-hover:text-amber">{trip.title}</span>
                          <span className="text-sm text-mist">{tripDates(trip)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
