import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublicTrips, getAliveItems, getLearnings } from "@/lib/queries";
import { MemoriesTabs, type MemoriesView } from "@/features/memories/MemoriesTabs";
import { AliveSlideshow, type AliveSlide } from "@/features/memories/AliveSlideshow";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";
import { dateRange } from "@/lib/dates";
import { LEARNING_CATEGORY_LABEL } from "@/types";
import type { LearningCategory } from "@prisma/client";

export const metadata: Metadata = { title: "Memories" };

export const dynamic = "force-dynamic";

const CATEGORY_ORDER: LearningCategory[] = [
  "ABOUT_MYSELF",
  "ABOUT_PEOPLE",
  "ABOUT_PLACES",
  "ABOUT_TRAVEL",
  "OTHER",
];

export default async function MemoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const sp = await searchParams;
  const view: MemoriesView =
    sp.view === "alive" || sp.view === "learnings" ? sp.view : "travel";
  const [trips, alive, learnings] = await Promise.all([getPublicTrips(), getAliveItems(), getLearnings()]);

  return (
    <NaturePage src={NATURE.waterfall} alt="A waterfall over mossy rock">
      <header className="mx-auto max-w-page px-4 pt-16 pb-10 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">MEMORIES</p>
          <h1 className="display mt-4 text-display text-paper">What the archive keeps</h1>
        </Reveal>
        <div className="mt-10">
          <MemoriesTabs current={view} />
        </div>
      </header>

      {view === "travel" && (
        <section className="mx-auto max-w-page px-4 pb-28 sm:px-6" aria-label="The journeys">
          <ul className="mt-10 divide-y divide-paper/15">
            {trips.map((trip) => (
              <Reveal key={trip.id} as="li">
                <Link
                  href={`/trips/${trip.slug}`}
                  className="group grid items-center gap-6 py-8 md:grid-cols-[12rem_1fr_auto] md:gap-10"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-forest-deep/60 shadow-deep">
                    {trip.cover_media ? (
                      <Image
                        src={trip.cover_media.public_url}
                        alt={trip.title}
                        fill
                        sizes="12rem"
                        className="object-cover transition-transform duration-1000 ease-drift group-hover:scale-[1.05]"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[#0e1410]/85">
                        <span className="text-meta-sm uppercase text-forest-mist">NO PICTURE YET</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="font-serif text-3xl text-paper transition-colors group-hover:text-ochre-bright">
                      {trip.title}
                    </h2>
                    <p className="mt-1 text-meta uppercase text-paper/60">
                      {trip.location.name} · {trip.country}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-meta-sm uppercase text-forest-mist">{dateRange(trip.start_date, trip.end_date)}</p>
                    <p className="mt-1 text-meta-sm uppercase text-paper/55">{trip._count.media} PHOTOS</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
          {trips.length === 0 && (
            <p className="mt-16 text-meta uppercase text-paper/60">No journeys written down yet.</p>
          )}
        </section>
      )}

      {view === "alive" && (
        <section className="pb-28" aria-label="Alive moments">
          <AliveSlideshow
            slides={alive.aliveMedia.slice(0, 8).map((m) => ({
              id: m.id,
              url: m.public_url,
              caption: m.caption,
              tripTitle: m.trip?.title ?? null,
              tripSlug: m.trip?.slug ?? null,
            }))}
          />
          <div className="mx-auto max-w-page px-4 pt-14 sm:px-6">
          <p className="max-w-measure font-serif italic text-paper/75">
            Moments that felt like more than a moment. Mostly wordless, mostly still attached to their trip.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {alive.aliveMedia.map((m) => (
              <Reveal key={m.id} as="figure" className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-forest-deep/60 shadow-deep">
                  <Image
                    src={m.public_url}
                    alt={m.caption ?? ""}
                    fill
                    sizes="(min-width: 72rem) 22rem, 92vw"
                    className="object-cover transition-transform duration-[1200ms] ease-drift group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                </div>
                {(m.caption || m.trip) && (
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="font-serif italic text-paper/80">{m.caption ?? "—"}</span>
                    {m.trip && (
                      <Link
                        href={`/trips/${m.trip.slug}`}
                        className="shrink-0 text-meta-sm uppercase text-forest-mist hover:text-ochre-bright"
                      >
                        {m.trip.title}
                      </Link>
                    )}
                  </figcaption>
                )}
              </Reveal>
            ))}
          </div>
          <div className="mt-16 space-y-6">
            {alive.memories.map((mem) => (
              <Reveal key={mem.id}>
                <blockquote className="max-w-measure border-l-2 border-ochre/60 pl-6 font-serif text-2xl italic leading-snug text-paper">
                  “{mem.content}”
                  {mem.trip && (
                    <span className="mt-2 block text-meta-sm uppercase not-italic text-forest-mist">— {mem.trip.title}</span>
                  )}
                </blockquote>
              </Reveal>
            ))}
          </div>
          {alive.aliveMedia.length === 0 && alive.memories.length === 0 && (
            <p className="mt-16 pb-4 text-meta uppercase text-paper/60">No moments marked alive yet.</p>
          )}
          </div>
        </section>
      )}

      {view === "learnings" && (
        <section className="mx-auto max-w-page px-4 pb-28 sm:px-6" aria-label="What was learned">
          <p className="mt-10 max-w-measure font-serif italic text-paper/75">
            Not travel advice — just things the owner has actually learned. One sentence is a complete entry.
          </p>
          <div className="mt-12 grid gap-12 md:grid-cols-2">
            {CATEGORY_ORDER.filter((c) => learnings.some((l) => l.category === c)).map((category) => (
              <div key={category}>
                <h2 className="eyebrow text-ochre-bright">{LEARNING_CATEGORY_LABEL[category]}</h2>
                <ul className="mt-5 space-y-5">
                  {learnings
                    .filter((l) => l.category === category)
                    .map((l) => (
                      <li key={l.id} className="max-w-md">
                        <p className="font-serif text-xl italic leading-snug text-paper">{l.content}</p>
                        {l.trip_id && <p className="mt-1 text-meta-sm uppercase text-paper/55">— FROM A JOURNEY</p>}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          {learnings.length === 0 && (
            <p className="mt-16 text-meta uppercase text-paper/60">Nothing learned worth keeping yet.</p>
          )}
        </section>
      )}
    </NaturePage>
  );
}