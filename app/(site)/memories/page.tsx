import type { Metadata } from "next";
import Link from "next/link";
import { getArchive, alivePhotos } from "@/lib/queries";
import { MemoriesTabs, type MemoriesView } from "@/features/memories/MemoriesTabs";
import { AliveSlideshow } from "@/features/memories/AliveSlideshow";
import { PageIntro } from "@/components/ui/PageIntro";
import { TripCard } from "@/components/trips/TripCard";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { LearningCategory } from "@prisma/client";

export const metadata: Metadata = { title: "Memories" };
export const dynamic = "force-dynamic";

const CATEGORY_ORDER: LearningCategory[] = ["ABOUT_MYSELF", "ABOUT_PEOPLE", "ABOUT_PLACES", "ABOUT_TRAVEL", "OTHER"];

export default async function MemoriesPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const sp = await searchParams;
  const view: MemoriesView = sp.view === "alive" || sp.view === "learnings" ? sp.view : "travel";
  const archive = await getArchive();
  const alive = alivePhotos(archive);
  const { trips, memories, learnings } = archive;

  return (
    <>
      <PageIntro title="What the archive keeps">
        <MemoriesTabs
          current={view}
          counts={{ travel: trips.length, alive: alive.length + memories.length, learnings: learnings.length }}
        />
      </PageIntro>

      {view === "travel" && (
        <section className="mx-auto max-w-wide px-5 pb-28 sm:px-8" aria-label="Journeys">
          {trips.length === 0 ? (
            <p className="text-mist">No journeys published yet.</p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip, i) => (
                <li key={trip.id}>
                  <TripCard trip={trip} sizes="(min-width: 1024px) 28rem, (min-width: 640px) 46vw, 92vw" priority={i < 3} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {view === "alive" && (
        <section className="mx-auto max-w-wide px-5 pb-28 sm:px-8" aria-label="Marked alive">
          <p className="mb-8 max-w-2xl font-serif text-xl italic text-snow/75">
            Moments that felt like more than a moment. Mostly wordless, still attached to their journey.
          </p>
          <AliveSlideshow slides={alive} />
          {memories.length > 0 && (
            <div className="mt-16 grid gap-10 md:grid-cols-2">
              {memories.map((mem) => (
                <blockquote key={mem.id} className="border-l-2 border-amber pl-6">
                  <p className="font-serif text-[1.9rem] italic leading-snug">“{mem.content}”</p>
                  {mem.tripSlug && (
                    <Link href={`/trips/${mem.tripSlug}`} className="text-link mt-3 inline-block text-mist">
                      {mem.tripTitle}
                    </Link>
                  )}
                </blockquote>
              ))}
            </div>
          )}
          {alive.length === 0 && memories.length === 0 && <p className="text-mist">Nothing marked alive yet.</p>}
        </section>
      )}

      {view === "learnings" && (
        <section className="mx-auto max-w-wide px-5 pb-28 sm:px-8" aria-label="What was learned">
          <p className="max-w-2xl font-serif text-xl italic text-snow/75">
            Not travel advice. Things I actually learned. One sentence is a complete entry.
          </p>
          <div className="mt-12 grid gap-14 md:grid-cols-2">
            {CATEGORY_ORDER.filter((c) => learnings.some((l) => l.category === c)).map((category) => (
              <div key={category}>
                <h2 className="text-amber">{CATEGORY_LABEL[category]}</h2>
                <ul className="mt-4 space-y-6">
                  {learnings
                    .filter((l) => l.category === category)
                    .map((l) => (
                      <li key={l.id}>
                        <p className="font-serif text-[1.75rem] leading-snug">{l.content}</p>
                        {l.tripSlug && (
                          <Link href={`/trips/${l.tripSlug}`} className="text-link mt-1 inline-block text-sm text-mist">
                            Learned on {l.tripTitle}
                          </Link>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          {learnings.length === 0 && <p className="mt-10 text-mist">Nothing learned worth keeping yet.</p>}
        </section>
      )}
    </>
  );
}
