import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { NatureSection } from "@/components/ui/NatureSection";
import { NATURE } from "@/lib/demo-images";

type MomentProps = {
  items: Array<{
    url?: string | null;
    caption?: string | null;
    kind: "photo" | "memory";
    content?: string | null;
    tripTitle?: string | null;
    tripSlug?: string | null;
  }>;
};

/**
 * One unexplained moment, mostly wordless. Chosen for feeling, not content.
 * If there is nothing to say, there is no section.
 */
export function UnexplainedMoment({ items }: MomentProps) {
  const meaningful = items.filter((m) => m.kind === "photo" && m.url);
  const memories = items.filter((m) => m.kind === "memory" && m.content);
  const pick = meaningful[0] ?? memories[0];
  if (!pick) return null;

  return (
    <NatureSection src={NATURE.blackSand} alt="A black sand coastline" scrim="deep">
      <section className="mx-auto max-w-page px-4 py-24 sm:px-6" aria-label="One unexplained moment">
        <div className="mx-auto grid max-w-page items-center gap-8 sm:px-6 lg:grid-cols-[1.3fr_1fr]">
          <Reveal>
            <p className="eyebrow text-forest-mist">ONE UNEXPLAINED MOMENT</p>
            {pick.kind === "photo" && pick.url ? (
              <figure className="relative mt-8 aspect-[4/5] overflow-hidden bg-forest-deep/60 shadow-deep">
                <Image src={pick.url} alt={pick.caption ?? ""} fill sizes="(min-width: 72rem) 40rem, 92vw" className="object-cover" loading="lazy" />
              </figure>
            ) : (
              <blockquote className="display mt-8 text-pull italic leading-snug text-paper">{pick.content}</blockquote>
            )}
          </Reveal>
          <Reveal delay={140}>
            <div className="max-w-sm">
              <p className="font-serif text-lead italic text-paper/90">{pick.caption ?? pick.content}</p>
              {pick.tripSlug && pick.tripTitle && (
                <Link href={`/trips/${pick.tripSlug}`} className="mt-4 inline-block text-meta uppercase text-ochre-bright hover:text-paper">
                  FROM {pick.tripTitle} →
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </NatureSection>
  );
}