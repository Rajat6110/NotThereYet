import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DESTINATION_STATUS_LABEL } from "@/types";
import type { Prisma } from "@prisma/client";

type NextPlacesProp = Prisma.DestinationGetPayload<{ include: { location: true } }>[];

/** Places still waiting — a list, never a bucket list with checkmarks. */
export function NextPlaces({ places }: { places: NextPlacesProp }) {
  if (places.length === 0) return null;
  return (
    <section className="mx-auto max-w-page px-4 pb-24 sm:px-6" aria-label="Places still waiting">
      <SectionHeading eyebrow="STILL AHEAD" moreHref="/atlas/next" moreLabel="OPEN THE LIST">
        Places still waiting
      </SectionHeading>

      <ul className="mt-12 divide-y divide-paper-line">
        {places.slice(0, 6).map((p, i) => (
          <Reveal key={p.id} as="li" delay={i * 40}>
            <Link href="/atlas/next" className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6">
              <span className="font-serif text-2xl text-forest transition-colors group-hover:text-ochre md:text-3xl">
                {p.location.name}
              </span>
              <span className="flex items-baseline gap-6">
                <span className="text-meta uppercase text-ink/50">{p.location.country}</span>
                <span className="text-meta-sm uppercase text-ochre">{DESTINATION_STATUS_LABEL[p.status]}</span>
              </span>
            </Link>
            {p.reason && (
              <p className="max-w-measure pb-6 font-serif italic text-ink/70">— {p.reason}</p>
            )}
          </Reveal>
        ))}
      </ul>
    </section>
  );
}