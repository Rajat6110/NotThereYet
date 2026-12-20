import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTripBySlug } from "@/lib/queries";
import { Gallery } from "@/components/trips/Gallery";
import { Globe } from "@/components/globe/Globe";
import { daysBetween, tripDates } from "@/lib/dates";
import { plural } from "@/lib/labels";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getTripBySlug((await params).slug);
  if (!found) return { title: "Journey not found" };
  const { trip } = found;
  return {
    title: trip.title,
    description: trip.description ?? `${trip.place.name}, ${trip.country} — ${tripDates(trip)}.`,
    openGraph: trip.cover ? { images: [{ url: trip.cover.url }] } : undefined,
  };
}

export default async function TripPage({ params }: Props) {
  const found = await getTripBySlug((await params).slug);
  if (!found) notFound(); // drafts and unknown slugs alike
  const { trip, newer, older } = found;

  const photos = trip.media.filter((m) => m.kind === "photo").length;
  const videos = trip.media.filter((m) => m.kind === "video").length;
  const gallery = trip.media.filter((m) => m.id !== trip.cover?.id);
  const facts = [
    tripDates(trip),
    plural(daysBetween(trip.start, trip.end), "day"),
    photos ? plural(photos, "photograph") : null,
    videos ? plural(videos, "film") : null,
  ].filter(Boolean);

  return (
    <article>
      <header className="relative isolate flex min-h-[88svh] items-end overflow-hidden">
        {trip.cover && trip.cover.kind === "photo" ? (
          <Image
            src={trip.cover.url}
            alt={trip.cover.alt ?? trip.title}
            fill
            priority
            sizes="100vw"
            className="-z-20 animate-fade object-cover"
          />
        ) : (
          <div className="absolute inset-0 -z-20 bg-night-raised" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/45 to-night/20" aria-hidden />
        <div className="mx-auto w-full max-w-wide px-5 pb-14 sm:px-8">
          <p className="animate-rise text-snow/80">
            {[trip.place.name, trip.region, trip.country].filter(Boolean).join(", ")}
          </p>
          <h1 className="display mt-3 max-w-5xl animate-rise text-[clamp(3rem,9vw,7.5rem)] [animation-delay:100ms]">
            {trip.title}
          </h1>
          <p className="mt-5 animate-rise text-snow/75 [animation-delay:200ms]">{facts.join(", ")}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-wide gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1fr_18rem] md:gap-16">
        <div>
          {trip.description ? (
            <p className="max-w-[38rem] font-serif text-[1.6rem] leading-[1.45] text-snow/90">{trip.description}</p>
          ) : (
            <p className="max-w-[38rem] font-serif text-[1.35rem] italic text-mist">
              No words for this one. Just the place, the dates, and what the camera kept.
            </p>
          )}
          {trip.moods.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="How it felt">
              {trip.moods.map((m) => (
                <li key={m} className="rounded-full border border-snow/20 px-3.5 py-1 text-sm capitalize text-snow/80">
                  {m.toLowerCase()}
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside className="space-y-8">
          {!(trip.place.lat === 0 && trip.place.lng === 0) && (
            <Globe
              pins={[{ id: trip.place.id, name: trip.place.name, country: trip.place.country, lat: trip.place.lat, lng: trip.place.lng, status: "BEEN" }]}
              focus={{ lat: trip.place.lat, lng: trip.place.lng }}
              selectedId={trip.place.id}
              interactive={false}
              autoRotate={false}
              zoom={3.6}
              label={`${trip.place.name} on the globe`}
              className="relative aspect-square w-full max-w-[18rem]"
            />
          )}
          {trip.people.length > 0 && (
            <div>
              <h2 className="text-sm text-mist">Alongside</h2>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                {trip.people.map((p) => (
                  <li key={p.id}>
                    <Link href={`/alongside/${p.slug}`} className="font-serif text-2xl text-snow hover:text-amber">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {gallery.length > 0 && (
        <section className="mx-auto max-w-wide px-5 pb-20 sm:px-8" aria-label="Photographs from this journey">
          <Gallery items={gallery} title={trip.title} />
        </section>
      )}

      {trip.memories.length > 0 && (
        <section className="mx-auto max-w-wide px-5 pb-20 sm:px-8" aria-label="Memories from this journey">
          <div className="max-w-3xl space-y-8">
            {trip.memories.map((mem) => (
              <blockquote key={mem.id} className="border-l-2 border-amber pl-6 font-serif text-[clamp(1.6rem,3vw,2.25rem)] italic leading-snug">
                “{mem.content}”
              </blockquote>
            ))}
          </div>
        </section>
      )}

      <nav className="border-t border-night-line" aria-label="More journeys">
        <div className="mx-auto grid max-w-wide sm:grid-cols-2">
          {older ? (
            <Link href={`/trips/${older.slug}`} className="group px-5 py-10 sm:px-8">
              <span className="text-sm text-mist">Earlier journey</span>
              <span className="display mt-1 block text-3xl group-hover:text-amber">{older.title}</span>
            </Link>
          ) : (
            <Link href="/memories" className="group px-5 py-10 sm:px-8">
              <span className="text-sm text-mist">That was the first one</span>
              <span className="display mt-1 block text-3xl group-hover:text-amber">All journeys</span>
            </Link>
          )}
          {newer && (
            <Link href={`/trips/${newer.slug}`} className="group border-t border-night-line px-5 py-10 sm:border-l sm:border-t-0 sm:px-8 sm:text-right">
              <span className="text-sm text-mist">Later journey</span>
              <span className="display mt-1 block text-3xl group-hover:text-amber">{newer.title}</span>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
