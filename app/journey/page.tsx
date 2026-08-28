import type { Metadata } from "next";
import Link from "next/link";
import { getArchiveStats, getPublicTrips } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";
import { dateRange, yearOf, monthYear } from "@/lib/dates";

export const metadata: Metadata = { title: "The journey so far" };

export const dynamic = "force-dynamic";

export default async function JourneyPage() {
  const [stats, trips] = await Promise.all([getArchiveStats(), getPublicTrips()]);

  const byYear = trips.reduce<Record<string, typeof trips>>((acc, t) => {
    const y = String(yearOf(t.start_date));
    (acc[y] ||= []).push(t);
    return acc;
  }, {});
  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

  const mostReturned = trips.reduce<{ name: string; count: number } | null>((acc, t) => {
    if (!acc || t.location.name !== acc.name) {
      const count = trips.filter((x) => x.location.name === t.location.name).length;
      if (!acc || count > acc.count) return { name: t.location.name, count };
    }
    return acc;
  }, null);

  return (
    <NaturePage src={NATURE.trainWindow} alt="A landscape seen from a train window">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">JOURNEY</p>
          <h1 className="display mt-4 max-w-3xl text-display text-paper">The running account</h1>
          <p className="mt-6 max-w-measure text-paper/75">
            Real numbers, kept the way accounts should be kept — with warmth, not as a dashboard.
          </p>
        </Reveal>
      </header>

      <section className="mx-auto max-w-page px-4 pb-24 sm:px-6" aria-label="The totals">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-6">
          {[
            { v: stats.places, l: "PLACES SEEN" },
            { v: stats.trips, l: "JOURNEYS TAKEN" },
            { v: stats.daysAway, l: "DAYS AWAY" },
            { v: stats.people, l: "PEOPLE ALONGSIDE" },
            { v: stats.photos, l: "PHOTOS KEPT" },
            { v: stats.videos, l: "VIDEOS SAVED" },
          ].map((s, i) => (
            <Reveal key={s.l} delay={i * 50}>
              <dt className="order-2 mt-2 text-meta uppercase text-forest-mist">{s.l}</dt>
              <dd className="display order-1 text-display text-paper">{s.v.toLocaleString()}</dd>
            </Reveal>
          ))}
        </dl>
        {mostReturned && (
          <p className="mt-14 max-w-measure font-serif italic text-paper/80">
            Most-returned-to place so far: {mostReturned.name} ({mostReturned.count} visit{mostReturned.count === 1 ? "" : "s"}).
            Some places keep calling you back and you stop asking why.
          </p>
        )}
      </section>

      <section className="border-t border-paper/15 bg-[#0e1410]/55 py-24 backdrop-blur-sm" aria-label="The timeline">
        <div className="mx-auto max-w-page px-4 sm:px-6">
          <Reveal>
            <p className="eyebrow text-forest-mist">THE TIMELINE</p>
          </Reveal>
          <div className="mt-12 space-y-16">
            {years.map((year) => (
              <Reveal key={year}>
                <div className="grid gap-6 md:grid-cols-[8rem_1fr]">
                  <h2 className="display text-4xl text-paper">{year}</h2>
                  <ul className="border-l border-paper/15 pl-8">
                    {byYear[year].map((trip) => (
                      <li key={trip.id} className="group py-5">
                        <Link href={`/trips/${trip.slug}`} className="flex items-baseline justify-between gap-6">
                          <span className="font-serif text-2xl text-paper transition-colors group-hover:text-ochre-bright">
                            {trip.title}
                          </span>
                          <span className="hidden text-meta-sm uppercase text-forest-mist sm:block">
                            {trip.date_precision === "MONTH" ? monthYear(trip.start_date) : dateRange(trip.start_date, trip.end_date)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </NaturePage>
  );
}