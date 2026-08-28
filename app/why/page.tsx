import type { Metadata } from "next";
import { getWhy } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";

export const metadata: Metadata = { title: "Why" };

export const dynamic = "force-dynamic";

export default async function WhyPage() {
  const why = await getWhy();
  return (
    <NaturePage src={NATURE.loneSummit} alt="A lone summit under a pale sky">
      <section className="mx-auto max-w-page px-4 pt-20 pb-28 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">WHY I TRAVEL{why ? ` — ${new Date(why.created_at).getFullYear()}` : ""}</p>
          <div className="mt-10 max-w-3xl">
            <p className="display text-pull leading-relaxed text-paper">
              {why ? why.content : "I don't completely know why I travel."}
            </p>
          </div>
          <p className="mt-12 max-w-measure font-serif italic text-paper/65">
            This answer is expected to change. It is the whole point of writing it down at all.
          </p>
        </Reveal>
      </section>

      <section className="border-t border-paper/15 py-16 text-center">
        <p className="text-meta-sm uppercase text-paper/50">
          NOT THERE YET. — still figuring out who and where.
        </p>
      </section>
    </NaturePage>
  );
}