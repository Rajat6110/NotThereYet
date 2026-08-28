import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { NatureSection } from "@/components/ui/NatureSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NATURE } from "@/lib/demo-images";
import { DESTINATION_STATUS_LABEL } from "@/types";
import type { Prisma } from "@prisma/client";

type NextPlacesProp = Prisma.DestinationGetPayload<{ include: { location: true } }>[];

/** Places still waiting — a list, never a bucket list with checkmarks. */
export function NextPlaces({ places }: { places: NextPlacesProp }) {
  if (places.length === 0) return null;
  return (
    <NatureSection src={NATURE.roadAhead} alt="An open road leading into mountains">
      <section className="mx-auto max-w-page px-4 py-24 sm:px-6" aria-label="Places still waiting">
        <SectionHeading eyebrow="STILL AHEAD" moreHref="/atlas/next" moreLabel="OPEN THE LIST" dark>
          Places still waiting
        </SectionHeading>

        <ul className="mt-12 divide-y divide-paper/15">
          {places.slice(0, 6).map((p, i) => (
            <Reveal key={p.id} as="li" delay={i * 40}>
              <Link href="/atlas/next" className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6">
                <span className="font-serif text-2xl text-paper transition-colors group-hover:text-ochre-bright md:text-3xl">
                  {p.location.name}
                </span>
                <span className="flex items-baseline gap-6">
                  <span className="text-meta uppercase text-paper/60">{p.location.country}</span>
                  <span className="text-meta-sm uppercase text-ochre-bright">{DESTINATION_STATUS_LABEL[p.status]}</span>
                </span>
              </Link>
              {p.reason && (
                <p className="max-w-measure pb-6 font-serif italic text-paper/75">— {p.reason}</p>
              )}
            </Reveal>
          ))}
        </ul>
      </section>
    </NatureSection>
  );
}