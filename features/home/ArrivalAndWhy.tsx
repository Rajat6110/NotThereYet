import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { NatureSection } from "@/components/ui/NatureSection";
import { NATURE } from "@/lib/demo-images";

export function ArrivalAndWhy({
  memory,
  whyContent,
  whyVersion,
}: {
  memory?: string | null;
  whyContent?: string | null;
  whyVersion?: number | null;
}) {
  return (
    <>
      <NatureSection src={NATURE.ridgeLight} alt="A sunlit mountain ridge">
        <section className="mx-auto max-w-page px-4 py-24 text-center sm:px-6" aria-label="Not everywhere yet">
          <Reveal className="mx-auto max-w-measure">
            <p className="eyebrow text-forest-mist">NOT EVERYWHERE YET</p>
            <p className="display mt-5 text-pull italic leading-snug text-paper">
              Somewhere between leaving and arriving — and that is the whole point.
            </p>
          </Reveal>
        </section>
      </NatureSection>

      {memory && (
        <NatureSection src={NATURE.thinFog} alt="Fog rolling over hills">
          <section className="mx-auto max-w-page px-4 py-24 sm:px-6" aria-label="A random memory">
            <Reveal className="mx-auto max-w-measure border-l-2 border-ochre/60 pl-6">
              <p className="eyebrow text-forest-mist">ONE RANDOM MEMORY</p>
              <blockquote className="display mt-4 font-serif text-pull italic leading-snug text-paper">
                “{memory}”
              </blockquote>
            </Reveal>
          </section>
        </NatureSection>
      )}

      {whyContent && (
        <NatureSection src={NATURE.openTrail} alt="A trail through high country" scrim="deep">
          <section className="mx-auto max-w-page px-4 py-24 sm:px-6" aria-label="Why the owner travels">
            <Reveal className="max-w-3xl">
              <p className="eyebrow text-ochre-bright">WHY — AN ANSWER THAT KEEPS CHANGING</p>
              <p className="display mt-6 text-pull leading-relaxed text-paper/95">
                {whyContent.length > 220 ? `${whyContent.slice(0, 220).trimEnd()}…` : whyContent}
              </p>
              <Link href="/why" className="mt-8 inline-block text-meta uppercase tracking-meta text-ochre-bright hover:text-paper">
                {whyVersion ? `KEEP READING · VERSION ${whyVersion}` : "KEEP READING"} →
              </Link>
            </Reveal>
          </section>
        </NatureSection>
      )}
    </>
  );
}