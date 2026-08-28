import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPersonBySlug } from "@/lib/queries";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";
import { dateRange, yearOf } from "@/lib/dates";

export const metadata: Metadata = { title: "A person alongside" };

export const dynamic = "force-dynamic";

export default async function PersonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const person = await getPersonBySlug(slug);
  if (!person) notFound();

  type SharedJourney = {
    key: string;
    year: string;
    slug: string;
    title: string;
    place: string;
    start: Date;
    end: Date | null;
  };

  const journeys: SharedJourney[] = person.trips.map((t) => ({
    key: t.trip_id,
    year: String(yearOf(t.trip.start_date)),
    slug: t.trip.slug,
    title: t.trip.title,
    place: t.trip.location.name,
    start: t.trip.start_date,
    end: t.trip.end_date ?? null,
  }));

  const years = [...new Set(journeys.map((j) => j.year))].sort((a, b) => Number(b) - Number(a));

  return (
    <NaturePage src={NATURE.eveningWalk} alt="An evening walk under a warm horizon">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <div className="flex items-center gap-8">
          {person.photo_url ? (
            <div className="relative aspect-square w-24 overflow-hidden rounded-full bg-forest-deep/60">
              <Image src={person.photo_url} alt={person.name} fill className="object-cover" sizes="6rem" />
            </div>
          ) : (
            <div className="flex aspect-square w-24 items-center justify-center rounded-full bg-forest-deep/60">
              <span className="font-serif text-3xl text-paper">{person.name.charAt(0)}</span>
            </div>
          )}
          <div>
            <p className="eyebrow text-forest-mist">ALONGSIDE</p>
            <h1 className="display mt-2 text-display text-paper">{person.name}</h1>
          </div>
        </div>
        {person.notes && <p className="mt-8 max-w-measure font-serif text-lead italic text-paper/85">{person.notes}</p>}
      </header>

      <section className="mx-auto max-w-page px-4 pb-28 sm:px-6">
        <p className="eyebrow text-forest-mist">THE JOURNEYS SHARED</p>
        <div className="mt-8 space-y-10">
          {years.map((year) => (
            <div key={year}>
              <h2 className="eyebrow text-ochre-bright">{year}</h2>
              <ul className="mt-4 space-y-5">
                {journeys
                  .filter((j) => j.year === year)
                  .map((t) => (
                    <li key={t.key}>
                      <Link href={`/trips/${t.slug}`} className="group flex items-baseline justify-between gap-6 border-b border-paper/15 pb-4">
                        <span className="font-serif text-2xl text-paper transition-colors group-hover:text-ochre-bright">
                          {t.title}
                        </span>
                        <span className="text-meta-sm uppercase text-forest-mist">
                          {t.place} · {dateRange(t.start, t.end)}
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        <nav className="mt-16">
          <Link href="/alongside" className="text-meta-sm uppercase text-forest-mist transition-colors hover:text-ochre-bright">
            ← EVERYONE
          </Link>
        </nav>
      </section>
    </NaturePage>
  );
}