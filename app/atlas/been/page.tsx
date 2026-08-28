import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBeenChapters } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";
import { dateRange, yearOf } from "@/lib/dates";

export const metadata: Metadata = { title: "Been — places that happened" };

export const dynamic = "force-dynamic";

export default async function BeenPage() {
  const chapters = (await getBeenChapters()).filter((c) => c.trips.length > 0);
  if (chapters.length === 0) notFound();

  return (
    <NaturePage src={NATURE.highlandRoad} alt="A road through the highlands">
      <header className="mx-auto max-w-page px-4 pt-16 pb-14 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">ATLAS · BEEN</p>
          <h1 className="display mt-4 max-w-3xl text-display text-paper">Places that happened</h1>
        </Reveal>
      </header>

      <div className="mx-auto max-w-page space-y-24 px-4 pb-28 sm:px-6">
        {chapters.map((chapter, i) => {
          const cover = chapter.cover_image ?? chapter.trips[0]?.cover_media?.public_url ?? null;
          const first = chapter.trips[0];
          const last = chapter.trips[chapter.trips.length - 1];
          const wide = i % 2 === 0;
          return (
            <Reveal key={chapter.id}>
              <article className={`grid items-end gap-6 md:grid-cols-[1.5fr_1fr] md:gap-12 ${wide ? "" : "md:[direction:rtl]"}`}>
                <figure className={`relative aspect-[16/11] overflow-hidden bg-forest-deep/60 shadow-deep md:[direction:ltr]`}>
                  {cover ? (
                    <Image
                      src={cover}
                      alt={chapter.location.name}
                      fill
                      sizes="(min-width: 72rem) 52rem, 92vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#0e1410]/85">
                      <span className="text-meta uppercase text-forest-mist">{chapter.location.name}</span>
                    </div>
                  )}
                  <span className="absolute left-4 top-4 bg-[#0e1410]/85 px-2.5 py-1 text-meta-sm uppercase text-paper">
                    FIRST VISIT {first ? yearOf(first.start_date) : "—"}
                  </span>
                </figure>

                <div className="md:[direction:ltr]">
                  <h2 className="display text-chapter text-paper md:text-[2.6rem]">{chapter.location.name}</h2>
                  <p className="mt-1 text-meta uppercase text-paper/60">
                    {chapter.location.country}
                    {chapter.location.region ? ` · ${chapter.location.region}` : ""}
                  </p>
                  <p className="mt-3 text-meta-sm uppercase text-forest-mist">
                    {chapter.trips.length} JOURNEY{chapter.trips.length === 1 ? "" : "S"}
                    {last ? ` · MOST RECENT ${yearOf(last.start_date)}` : ""}
                  </p>
                  {chapter.reason && <p className="mt-5 max-w-sm font-serif italic text-paper/80">{chapter.reason}</p>}

                  <ul className="mt-6 space-y-2 border-l border-paper/15 pl-5">
                    {chapter.trips.map((trip) => (
                      <li key={trip.id}>
                        <Link href={`/trips/${trip.slug}`} className="group flex items-baseline justify-between gap-6">
                          <span className="text-paper/90 transition-colors group-hover:text-ochre-bright">{trip.title}</span>
                          <span className="text-meta-sm uppercase text-forest-mist">{dateRange(trip.start_date, trip.end_date)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </NaturePage>
  );
}