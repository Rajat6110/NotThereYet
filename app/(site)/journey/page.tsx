import type { Metadata } from "next";
import Link from "next/link";
import { getArchive, statsOf } from "@/lib/queries";
import { PageIntro } from "@/components/ui/PageIntro";
import { CountUp } from "@/components/ui/CountUp";
import { daysBetween, tripDates, yearOf } from "@/lib/dates";
import { plural } from "@/lib/labels";

export const metadata: Metadata = { title: "The journey so far" };
export const dynamic = "force-dynamic";

export default async function JourneyPage() {
  const archive = await getArchive();
  const stats = statsOf(archive);
  const { trips } = archive;

  const years = [...new Set(trips.map((t) => yearOf(t.start)))];
  const visits = new Map<string, number>();
  for (const t of trips) visits.set(t.place.name, (visits.get(t.place.name) ?? 0) + 1);
  const mostReturned = [...visits.entries()].sort((a, b) => b[1] - a[1])[0];
  const longest = [...trips].sort((a, b) => daysBetween(b.start, b.end) - daysBetween(a.start, a.end))[0];

  const totals = [
    { v: stats.places, l: "places seen" },
    { v: stats.countries, l: "countries" },
    { v: stats.trips, l: "journeys" },
    { v: stats.daysAway, l: "days away" },
    { v: stats.people, l: "people alongside" },
    { v: stats.photos + stats.videos, l: "photographs and films kept" },
  ];

  return (
    <>
      <PageIntro title="The running account" lead="Real numbers, kept the way a diary keeps them." />

      <section className="mx-auto max-w-wide px-5 pb-20 sm:px-8" aria-label="Totals">
        <dl className="grid grid-cols-2 border-t border-night-line md:grid-cols-3">
          {totals.map((s) => (
            <div key={s.l} className="border-b border-night-line py-8 pr-6">
              <dd className="display text-[clamp(3rem,7vw,5.5rem)] text-snow">
                <CountUp value={s.v} />
              </dd>
              <dt className="mt-1 text-mist">{s.l}</dt>
            </div>
          ))}
        </dl>
        {(mostReturned || longest) && (
          <p className="mt-10 max-w-2xl font-serif text-xl italic text-snow/80">
            {mostReturned && mostReturned[1] > 1
              ? `${mostReturned[0]} keeps calling me back: ${plural(mostReturned[1], "visit")} so far. `
              : ""}
            {longest && `The longest stretch away was ${longest.title}, ${plural(daysBetween(longest.start, longest.end), "day")}.`}
          </p>
        )}
      </section>

      <section className="border-t border-night-line bg-night-deep/60 py-20" aria-labelledby="timeline-title">
        <div className="mx-auto max-w-wide px-5 sm:px-8">
          <h2 id="timeline-title" className="display text-[clamp(2.25rem,5vw,3.5rem)]">
            Year by year
          </h2>
          {trips.length === 0 && <p className="mt-6 text-mist">The timeline starts with the first published journey.</p>}
          <ol className="mt-12">
            {years.map((year) => (
              <li key={year} className="grid gap-4 border-t border-night-line py-10 md:grid-cols-[10rem_1fr]">
                <h3 className="display text-5xl text-amber">{year}</h3>
                <ol className="relative space-y-6 border-l border-night-line pl-8">
                  {trips
                    .filter((t) => yearOf(t.start) === year)
                    .map((t) => (
                      <li key={t.id} className="relative">
                        <span className="absolute -left-[2.35rem] top-3 h-3 w-3 rounded-full bg-amber shadow-[0_0_12px_#F2A541]" aria-hidden />
                        <Link href={`/trips/${t.slug}`} className="group flex flex-wrap items-baseline justify-between gap-x-6">
                          <span className="font-serif text-[1.9rem] group-hover:text-amber">{t.title}</span>
                          <span className="text-mist">
                            {t.place.name}, {tripDates(t)}
                          </span>
                        </Link>
                      </li>
                    ))}
                </ol>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
