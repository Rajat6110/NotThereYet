import type { Metadata } from "next";
import { getWhy } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "Why" };

export const dynamic = "force-dynamic";

export default async function WhyPage() {
  const why = await getWhy();
  return (
    <div className="bg-paper paper-grain">
      <section className="mx-auto max-w-page px-4 pt-20 pb-28 sm:px-6">
        <Reveal>
          <p className="eyebrow text-moss">WHY I TRAVEL{why ? ` — ${new Date(why.created_at).getFullYear()}` : ""}</p>
          <div className="mt-10 max-w-3xl">
            <p className="display text-pull leading-relaxed text-forest">
              {why ? why.content : "I don't completely know why I travel."}
            </p>
          </div>
          <p className="mt-12 max-w-measure font-serif italic text-ink/60">
            This answer is expected to change. It is the whole point of writing it down at all.
          </p>
        </Reveal>
      </section>

      <section className="border-t border-paper-line py-16 text-center">
        <p className="text-meta-sm uppercase text-ink/40">
          NOT THERE YET. — still figuring out who and where.
        </p>
      </section>
    </div>
  );
}