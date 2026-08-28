import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { NatureSection } from "@/components/ui/NatureSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NATURE } from "@/lib/demo-images";
import type { Prisma } from "@prisma/client";

type PeopleProp = Prisma.PersonGetPayload<{ include: { trips: true } }>[];

export function PeopleStrip({ people }: { people: PeopleProp }) {
  if (people.length === 0) return null;
  return (
    <NatureSection src={NATURE.highlandRoad} alt="A road through the highlands">
      <section className="py-24" aria-label="The people alongside">
        <div className="mx-auto max-w-page px-4 sm:px-6">
          <SectionHeading eyebrow="ALONGSIDE" moreHref="/alongside" moreLabel="SEE EVERYONE" dark>
            The people alongside
          </SectionHeading>
          <ul className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
            {people.map((p) => (
              <li key={p.id}>
                <Link href={`/alongside/${p.slug}`} className="group flex items-baseline gap-3">
                  <span className="font-serif text-3xl text-paper transition-colors group-hover:text-ochre-bright">{p.name}</span>
                  <span className="text-meta-sm uppercase text-forest-mist">{p.trips.length} JOURNEY{p.trips.length === 1 ? "" : "S"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </NatureSection>
  );
}