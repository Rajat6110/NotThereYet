import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPersonBySlug } from "@/lib/queries";
import { TripCard } from "@/components/trips/TripCard";
import { plural } from "@/lib/labels";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPersonBySlug((await params).slug);
  return { title: found ? `${found.person.name}, alongside` : "Not found" };
}

export default async function PersonPage({ params }: Props) {
  const found = await getPersonBySlug((await params).slug);
  if (!found) notFound();
  const { person, trips } = found;

  return (
    <>
      <header className="mx-auto max-w-wide px-5 pb-12 pt-32 sm:px-8 md:pt-40">
        <Link href="/alongside" className="text-link text-mist">
          Everyone alongside
        </Link>
        <div className="mt-8 flex items-center gap-6">
          {person.photo ? (
            <span className="relative block h-24 w-24 overflow-hidden rounded-full">
              <Image src={person.photo} alt="" fill sizes="96px" className="object-cover" />
            </span>
          ) : (
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-amber/15 font-serif text-5xl text-amber" aria-hidden>
              {person.name.charAt(0)}
            </span>
          )}
          <div>
            <h1 className="display animate-rise text-[clamp(3rem,8vw,6rem)]">{person.name}</h1>
            <p className="text-mist">{plural(trips.length, "journey")} together</p>
          </div>
        </div>
        {person.notes && <p className="mt-8 max-w-2xl font-serif text-[1.6rem] italic leading-snug text-snow/85">{person.notes}</p>}
      </header>
      <section className="mx-auto max-w-wide px-5 pb-28 sm:px-8" aria-label="Journeys together">
        {trips.length === 0 ? (
          <p className="text-mist">No published journeys together yet.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <li key={trip.id}>
                <TripCard trip={trip} sizes="(min-width: 1024px) 28rem, (min-width: 640px) 46vw, 92vw" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
