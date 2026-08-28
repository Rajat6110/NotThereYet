import { Reveal } from "@/components/ui/Reveal";
import { NatureSection } from "@/components/ui/NatureSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NATURE } from "@/lib/demo-images";

type Numbers = { trips: number; places: number; daysAway: number; people: number; photos: number; videos: number };

/** Running numbers with warmth — an account, not a dashboard. */
export function Numbers({ n }: { n: Numbers }) {
  return (
    <NatureSection src={NATURE.lastLight} alt="Last light over the hills" scrim="deep">
      <section className="mx-auto max-w-page px-4 py-24 sm:px-6" aria-label="The running totals">
        <SectionHeading eyebrow="SO FAR" dark>The running numbers</SectionHeading>
        <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-5">
          {[
            { value: n.places, label: "PLACES" },
            { value: n.trips, label: "JOURNEYS" },
            { value: n.daysAway, label: "DAYS AWAY" },
            { value: n.people, label: "PEOPLE ALONGSIDE" },
            { value: n.photos + n.videos, label: "THINGS KEPT" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 60}>
              <dt className="order-2 mt-2 text-meta uppercase text-forest-mist">{s.label}</dt>
              <dd className="display order-1 text-display text-paper">
                {s.value.toLocaleString()}
              </dd>
            </Reveal>
          ))}
        </dl>
        {n.daysAway > 0 && (
          <p className="mt-12 max-w-measure font-serif italic text-paper/75">
            Another {n.daysAway.toLocaleString()} days spent somewhere other than home — and none of them regretted yet.
          </p>
        )}
      </section>
    </NatureSection>
  );
}