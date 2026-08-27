import type { Metadata } from "next";
import { getNextPlaces } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { DESTINATION_STATUS_LABEL } from "@/types";

export const metadata: Metadata = { title: "Next — places still waiting" };

export const dynamic = "force-dynamic";

const STATUS_PRIORITY = ["DREAMING", "SOMEDAY", "PLANNING", "BOOKED"];

export default async function NextPage() {
  const places = (await getNextPlaces()).sort(
    (a, b) => STATUS_PRIORITY.indexOf(a.status) - STATUS_PRIORITY.indexOf(b.status)
  );

  return (
    <div className="bg-paper paper-grain">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <Reveal>
          <p className="eyebrow text-moss">ATLAS · NEXT</p>
          <h1 className="display mt-4 max-w-3xl text-display text-forest">Places still waiting</h1>
          <p className="mt-6 max-w-measure text-ink/70">
            Not a bucket list. Just a set of directions the owner keeps returning to — some with reasons,
            some with none at all.
          </p>
        </Reveal>
      </header>

      <div className="mx-auto max-w-page px-4 pb-28 sm:px-6">
        {places.length === 0 ? (
          <p className="text-meta uppercase text-ink/50">No places left on the list — for now.</p>
        ) : (
          <ul className="divide-y divide-paper-line">
            {places.map((p, i) => (
              <Reveal key={p.id} as="li" delay={Math.min(i * 60, 300)}>
                <article className="grid gap-4 py-10 md:grid-cols-[1fr_auto_10rem] md:items-baseline md:gap-10">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-5">
                      <h2 className="font-serif text-3xl text-forest">{p.location.name}</h2>
                      <span className="text-meta uppercase text-ink/50">{p.location.country}</span>
                    </div>
                    {p.reason && (
                      <p className="mt-3 max-w-measure font-serif italic text-ink/70">— {p.reason}</p>
                    )}
                  </div>
                  <span className="inline-block h-2 w-2 rounded-full border border-dashed border-ochre/70" aria-hidden />
                  <p className="text-meta-sm uppercase text-ochre md:text-right">
                    {DESTINATION_STATUS_LABEL[p.status]}
                  </p>
                </article>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}