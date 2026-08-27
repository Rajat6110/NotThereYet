import Link from "next/link";
import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { dateRange } from "@/lib/dates";
import type { PublicTrip } from "@/lib/queries";

export function RecentTrips({ trips }: { trips: PublicTrip[] }) {
  if (trips.length === 0) return null;
  return (
    <section className="mx-auto max-w-page px-4 pb-24 sm:px-6" aria-label="Recent journeys">
      <SectionHeading eyebrow="THE JOURNEY SO FAR" moreHref="/memories" moreLabel="SEE ALL JOURNEYS">
        Recent journeys
      </SectionHeading>

      <div className="mt-12 space-y-20">
        {trips.slice(0, 3).map((trip, i) => {
          const cover = trip.cover_media?.public_url;
          const wide = i % 2 === 0;
          return (
            <Reveal key={trip.id}>
              <Link
                href={`/trips/${trip.slug}`}
                className={`group grid items-end gap-6 ${wide ? "md:grid-cols-[1.6fr_1fr]" : "md:grid-cols-[1fr_1.6fr]"} md:gap-10`}
              >
                <div className={wide ? "" : "md:order-2"}>
                  <p className="text-meta uppercase text-moss">{dateRange(trip.start_date, trip.end_date)}</p>
                  <h3 className="display mt-3 text-chapter text-forest transition-colors group-hover:text-ochre">
                    {trip.title}
                  </h3>
                  <p className="mt-2 text-meta uppercase text-ink/50">
                    {trip.country}
                    {trip.region ? ` · ${trip.region}` : ""}
                  </p>
                  {trip.description && (
                    <p className="mt-4 max-w-measure font-serif italic leading-relaxed text-ink/75 line-clamp-3">
                      {trip.description}
                    </p>
                  )}
                  <p className="mt-4 text-meta-sm uppercase text-moss">
                    {trip._count.media} PHOTOS{trip.moods.length ? ` · ${trip.moods.map((m) => m.mood.name).join(" · ")}` : ""}
                  </p>
                </div>

                <div className={`relative aspect-[4/3] overflow-hidden bg-paper-c ${wide ? "" : "md:order-1"}`}>
                  {cover ? (
                    <Image
                      src={cover}
                      alt={trip.title}
                      fill
                      sizes="(min-width: 72rem) 44rem, 92vw"
                      className="object-cover transition-transform duration-[1400ms] ease-drift group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-forest-deep">
                      <span className="text-meta uppercase text-forest-mist">{trip.title}</span>
                    </div>
                  )}
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}