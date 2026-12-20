import type { Metadata } from "next";
import Link from "next/link";
import { getArchive, statsOf, nextPlaces, alivePhotos, atlasPins, journeyRoute } from "@/lib/queries";
import { Hero } from "@/features/home/Hero";
import { TripCard } from "@/components/trips/TripCard";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { STATUS_LABEL, plural } from "@/lib/labels";

export const metadata: Metadata = { title: "A personal travel archive" };
export const dynamic = "force-dynamic";

const QUOTE = [
  "To see the world, things dangerous to come to,",
  "to see behind walls, draw closer,",
  "to find each other, and to feel.",
  "That is the purpose of life.",
];

export default async function HomePage() {
  const archive = await getArchive();
  const stats = statsOf(archive);
  const waiting = nextPlaces(archive);
  const alive = alivePhotos(archive);
  const moment = alive[0] ?? null;
  const memory = archive.memories[0] ?? null;
  const people = archive.people.filter((p) => p.tripIds.length > 0);

  return (
    <>
      <Hero
        stats={stats}
        waiting={waiting.length}
        latest={archive.trips[0] ?? null}
        pins={atlasPins(archive)}
        route={journeyRoute(archive)}
      />

      {/* The owner's favourite lines — the reason the archive exists. */}
      <section className="mx-auto max-w-wide px-5 py-28 sm:px-8 md:py-40" aria-label="A favourite quote">
        <Reveal>
          <blockquote className="max-w-4xl">
            <p className="font-serif text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.18] text-snow">
              {QUOTE.map((line, i) => (
                <span key={line} className={i === QUOTE.length - 1 ? "block text-amber" : "block"}>
                  {line}
                </span>
              ))}
            </p>
            <footer className="mt-6 text-mist">The Secret Life of Walter Mitty</footer>
          </blockquote>
        </Reveal>
      </section>

      {archive.trips.length > 0 && (
        <section className="pb-28" aria-labelledby="journeys-title">
          <div className="mx-auto flex max-w-wide items-end justify-between gap-6 px-5 sm:px-8">
            <h2 id="journeys-title" className="display text-[clamp(2.25rem,5vw,3.75rem)]">
              Journeys
            </h2>
            <Link href="/memories" className="text-link mb-2 text-[0.9375rem] text-snow/80">
              All {plural(archive.trips.length, "journey")}
            </Link>
          </div>
          <ul className="strip mt-10 flex gap-5 overflow-x-auto px-5 pb-4 sm:px-8 xl:px-[max(2rem,calc((100vw-88rem)/2+2rem))]">
            {archive.trips.slice(0, 8).map((trip, i) => (
              <li key={trip.id} className="w-[78vw] shrink-0 sm:w-[22rem]">
                <TripCard trip={trip} sizes="(min-width: 640px) 22rem, 78vw" priority={i === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {(moment || memory) && (
        <section className="mx-auto max-w-wide px-5 pb-28 sm:px-8 md:pb-40" aria-labelledby="alive-title">
          <div className="grid items-end gap-10 md:grid-cols-[1.35fr_1fr] md:gap-16">
            {moment && (
              <Reveal>
                <Photo
                  src={moment.url}
                  alt={moment.alt ?? "A moment marked alive"}
                  sizes="(min-width: 768px) 55vw, 100vw"
                  className="aspect-[4/3] rounded-[1.25rem]"
                />
              </Reveal>
            )}
            <div>
              <h2 id="alive-title" className="text-mist">
                Marked alive
              </h2>
              {moment?.caption && (
                <p className="mt-4 font-serif text-[clamp(1.6rem,3vw,2.4rem)] italic leading-tight text-snow">
                  {moment.caption}
                </p>
              )}
              {memory && (
                <p className="mt-8 border-l-2 border-amber/70 pl-5 font-serif text-xl italic text-snow/85">
                  “{memory.content}”
                  {memory.tripTitle && <span className="mt-1 block text-base not-italic text-mist">from {memory.tripTitle}</span>}
                </p>
              )}
              <Link href="/memories?view=alive" className="text-link mt-8 inline-block text-[0.9375rem] text-snow/80">
                Every moment marked alive
              </Link>
            </div>
          </div>
        </section>
      )}

      {(waiting.length > 0 || archive.why) && (
        <section className="border-t border-night-line bg-night-deep/60">
          <div className="mx-auto grid max-w-wide gap-16 px-5 py-24 sm:px-8 md:grid-cols-2 md:py-32">
            {waiting.length > 0 && (
              <div>
                <h2 className="display text-[clamp(2rem,4vw,3rem)]">Still out there</h2>
                <ul className="mt-8 divide-y divide-night-line border-y border-night-line">
                  {waiting.slice(0, 5).map((d) => (
                    <li key={d.id} className="flex items-baseline gap-4 py-4">
                      <span className="mt-1 h-3 w-3 shrink-0 self-center rounded-full border-2 border-lichen" aria-hidden />
                      <span className="flex-1">
                        <span className="font-serif text-2xl text-snow">{d.place.name}</span>
                        <span className="ml-2 text-mist">{d.place.country}</span>
                      </span>
                      <span className="text-sm text-lichen">{STATUS_LABEL[d.status]}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/atlas/next" className="text-link mt-6 inline-block text-[0.9375rem] text-snow/80">
                  The whole list, with reasons
                </Link>
              </div>
            )}
            {archive.why && (
              <div className="md:pt-2">
                <h2 className="text-mist">Why I travel, version {archive.why.version}</h2>
                <p className="mt-5 font-serif text-[1.6rem] leading-snug text-snow">
                  {archive.why.content.length > 240
                    ? `${archive.why.content.slice(0, 240).trimEnd()}…`
                    : archive.why.content}
                </p>
                <Link href="/why" className="text-link mt-6 inline-block text-[0.9375rem] text-snow/80">
                  Read the answer
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {people.length > 0 && (
        <section className="mx-auto max-w-wide px-5 py-24 sm:px-8" aria-labelledby="people-title">
          <h2 id="people-title" className="text-mist">
            Alongside
          </h2>
          <ul className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
            {people.map((p) => (
              <li key={p.id}>
                <Link href={`/alongside/${p.slug}`} className="group inline-flex items-baseline gap-3">
                  <span className="display text-[clamp(2.25rem,5vw,4rem)] text-snow transition-colors group-hover:text-amber">
                    {p.name}
                  </span>
                  <span className="text-sm text-mist">{plural(p.tripIds.length, "journey")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
