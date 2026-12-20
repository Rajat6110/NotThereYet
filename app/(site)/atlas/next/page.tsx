import type { Metadata } from "next";
import { getArchive, nextPlaces } from "@/lib/queries";
import { PageIntro } from "@/components/ui/PageIntro";
import { STATUS_LABEL } from "@/lib/labels";

export const metadata: Metadata = { title: "Places still waiting" };
export const dynamic = "force-dynamic";

export default async function NextPage() {
  const places = nextPlaces(await getArchive());

  return (
    <>
      <PageIntro
        title="Places still waiting"
        lead="Not a bucket list. A few directions I keep coming back to, some with reasons and some with none at all."
      />
      <div className="mx-auto max-w-wide px-5 pb-28 sm:px-8">
        {places.length === 0 ? (
          <p className="text-mist">Nothing on the list right now.</p>
        ) : (
          <ul className="border-t border-night-line">
            {places.map((p) => (
              <li key={p.id} className="grid gap-3 border-b border-night-line py-9 md:grid-cols-[1fr_1.4fr_9rem] md:items-baseline md:gap-10">
                <div className="flex items-baseline gap-4">
                  <span className="h-3.5 w-3.5 shrink-0 translate-y-[-0.2rem] rounded-full border-2 border-lichen" aria-hidden />
                  <div>
                    <h2 className="display text-[2.4rem]">{p.place.name}</h2>
                    <p className="text-mist">{p.place.country}</p>
                  </div>
                </div>
                <p className="font-serif text-xl italic text-snow/80">{p.reason ? `“${p.reason}”` : "No reason yet. That's allowed."}</p>
                <p className="text-lichen md:text-right">{STATUS_LABEL[p.status]}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
