import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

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
      <section className="mx-auto max-w-page px-4 py-24 sm:px-6" aria-label="Not everywhere yet">
        <Reveal className="mx-auto max-w-measure text-center">
          <p className="eyebrow text-moss">NOT EVERYWHERE YET</p>
          <p className="display mt-5 text-pull italic leading-snug text-forest">
            Somewhere between leaving and arriving — and that is the whole point.
          </p>
        </Reveal>
      </section>

      {memory && (
        <section className="mx-auto max-w-page px-4 pb-24 sm:px-6" aria-label="A random memory">
          <Reveal className="mx-auto max-w-measure border-l-2 border-ochre/40 pl-6">
            <p className="eyebrow text-moss">ONE RANDOM MEMORY</p>
            <blockquote className="display mt-4 font-serif text-pull italic leading-snug text-forest">
              “{memory}”
            </blockquote>
          </Reveal>
        </section>
      )}

      {whyContent && (
        <section className="bg-forest py-24 text-paper" aria-label="Why the owner travels">
          <div className="mx-auto max-w-page px-4 sm:px-6">
            <Reveal className="max-w-3xl">
              <p className="eyebrow text-ochre-bright">WHY — AN ANSWER THAT KEEPS CHANGING</p>
              <p className="display mt-6 text-pull leading-relaxed text-paper/95">
                {whyContent.length > 220 ? `${whyContent.slice(0, 220).trimEnd()}…` : whyContent}
              </p>
              <Link href="/why" className="mt-8 inline-block text-meta uppercase tracking-meta text-ochre-bright hover:text-paper">
                {whyVersion ? `KEEP READING · VERSION ${whyVersion}` : "KEEP READING"} →
              </Link>
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}