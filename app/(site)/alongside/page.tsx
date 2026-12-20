import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getArchive } from "@/lib/queries";
import { PageIntro } from "@/components/ui/PageIntro";
import { Tilt } from "@/components/ui/Tilt";
import { plural } from "@/lib/labels";

export const metadata: Metadata = { title: "Alongside" };
export const dynamic = "force-dynamic";

export default async function AlongsidePage() {
  const { people, trips } = await getArchive();
  const placesFor = (ids: string[]) =>
    [...new Set(trips.filter((t) => ids.includes(t.id)).map((t) => t.place.name))];

  return (
    <>
      <PageIntro title="Alongside" lead="Not a social graph. Just the handful of people who kept showing up." />
      <div className="mx-auto max-w-wide px-5 pb-28 sm:px-8">
        {people.length === 0 ? (
          <p className="text-mist">No one written down yet.</p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((p) => {
              const places = placesFor(p.tripIds);
              return (
                <li key={p.id}>
                  <Link href={`/alongside/${p.slug}`} className="group block">
                    <Tilt className="h-full rounded-[1.25rem] border border-night-line bg-night-raised/50 p-7 transition-colors group-hover:border-amber/50">
                      <div className="flex items-center gap-5">
                        {p.photo ? (
                          <span className="relative block h-16 w-16 overflow-hidden rounded-full">
                            <Image src={p.photo} alt="" fill sizes="64px" className="object-cover" />
                          </span>
                        ) : (
                          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/15 font-serif text-3xl text-amber" aria-hidden>
                            {p.name.charAt(0)}
                          </span>
                        )}
                        <div>
                          <h2 className="display text-[2.25rem] group-hover:text-amber">{p.name}</h2>
                          <p className="text-sm text-mist">{plural(p.tripIds.length, "journey")} together</p>
                        </div>
                      </div>
                      {p.notes && <p className="mt-6 font-serif text-xl italic leading-snug text-snow/85">{p.notes}</p>}
                      {places.length > 0 && <p className="mt-5 text-sm text-mist">{places.join(", ")}</p>}
                    </Tilt>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
