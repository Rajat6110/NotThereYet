import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Prisma } from "@prisma/client";

type PeopleProp = Prisma.PersonGetPayload<{ include: { trips: true } }>[];

export function PeopleStrip({ people }: { people: PeopleProp }) {
  if (people.length === 0) return null;
  return (
    <section className="border-y border-paper-line bg-paper-b py-20" aria-label="The people alongside">
      <div className="mx-auto max-w-page px-4 sm:px-6">
        <SectionHeading eyebrow="ALONGSIDE" moreHref="/alongside" moreLabel="SEE EVERYONE">
          The people alongside
        </SectionHeading>
        <ul className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
          {people.map((p) => (
            <li key={p.id}>
              <Link href={`/alongside/${p.slug}`} className="group flex items-baseline gap-3">
                <span className="font-serif text-3xl text-forest transition-colors group-hover:text-ochre">{p.name}</span>
                <span className="text-meta-sm uppercase text-moss">{p.trips.length} JOURNEY{p.trips.length === 1 ? "" : "S"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}