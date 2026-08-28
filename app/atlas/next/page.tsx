import type { Metadata } from "next";
import { getNextPlaces } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";
import { DESTINATION_STATUS_LABEL } from "@/types";

export const metadata: Metadata = { title: "Next — places still waiting" };

export const dynamic = "force-dynamic";

const STATUS_PRIORITY = ["DREAMING", "SOMEDAY", "PLANNING", "BOOKED"];

export default async function NextPage() {
  const places = (await getNextPlaces()).sort(
    (a, b) => STATUS_PRIORITY.indexOf(a.status) - STATUS_PRIORITY.indexOf(b.status)
  );

  return (
    <NaturePage src={NATURE.roadAhead} alt="An open road leading into mountains">
      <header className="mx-auto max-w-page px-4 pt-16 pb-12 sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">ATLAS · NEXT</p>
          <h1 className="display mt-4 max-w-3xl text-display text-paper">Places still waiting</h1>
          <p className="mt-6 max-w-measure text-paper/75">
            Not a bucket list. Just a set of directions the owner keeps returning to — some with reasons,
            some with none at all.
          </p>
        </Reveal>
      </header>

      <div className="mx-auto max-w-page px-4 pb-28 sm:px-6">
        {places.length === 0 ? (
          <p className="text-meta uppercase text-paper/60">No places left on the list — for now.</p>
        ) : (
          <ul className="divide-y divide-paper/15">
            {places.map((p, i) => (
              <Reveal key={p.id} as="li" delay={Math.min(i * 60, 300)}>
                <article className="grid gap-4 py-10 md:grid-cols-[1fr_auto_10rem] md:items-baseline md:gap-10">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-5">
                      <h2 className="font-serif text-3xl text-paper">{p.location.name}</h2>
                      <span className="text-meta uppercase text-paper/60">{p.location.country}</span>
                    </div>
                    {p.reason && (
                      <p className="mt-3 max-w-measure font-serif italic text-paper/75">— {p.reason}</p>
                    )}
                  </div>
                  <span className="inline-block h-2 w-2 rounded-full border border-dashed border-ochre-bright/70" aria-hidden />
                  <p className="text-meta-sm uppercase text-ochre-bright md:text-right">
                    {DESTINATION_STATUS_LABEL[p.status]}
                  </p>
                </article>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </NaturePage>
  );
}