import type { Metadata } from "next";
import Link from "next/link";
import { getArchive, atlasPins, journeyRoute, statsOf, nextPlaces } from "@/lib/queries";
import { AtlasExplorer } from "@/components/atlas/AtlasExplorer";
import { PageIntro } from "@/components/ui/PageIntro";
import { plural } from "@/lib/labels";

export const metadata: Metadata = { title: "The atlas" };
export const dynamic = "force-dynamic";

export default async function AtlasPage() {
  const archive = await getArchive();
  const pins = atlasPins(archive);
  const stats = statsOf(archive);
  const open = nextPlaces(archive).length;

  return (
    <>
      <PageIntro
        title="The atlas"
        lead={`${plural(stats.places, "place")} that happened, glowing. ${plural(open, "place")} still open, drawn as rings. The line between them is the order it all happened in.`}
      />
      <section className="mx-auto max-w-wide px-5 pb-24 sm:px-8">
        {pins.length > 0 ? (
          <AtlasExplorer pins={pins} route={journeyRoute(archive)} />
        ) : (
          <p className="text-mist">No places yet. Add one from the studio and it will appear here.</p>
        )}
        <div className="mt-16 grid gap-4 sm:grid-cols-2">
          <Link
            href="/atlas/been"
            className="group rounded-[1.25rem] border border-night-line p-7 transition-colors hover:border-amber/60"
          >
            <span className="display text-3xl text-snow group-hover:text-amber">Places that happened</span>
            <span className="mt-2 block text-mist">Each place as a chapter: first visit, latest visit, every journey.</span>
          </Link>
          <Link
            href="/atlas/next"
            className="group rounded-[1.25rem] border border-night-line p-7 transition-colors hover:border-lichen/60"
          >
            <span className="display text-3xl text-snow group-hover:text-lichen">Places still waiting</span>
            <span className="mt-2 block text-mist">Not a bucket list. A few directions I keep coming back to.</span>
          </Link>
        </div>
      </section>
    </>
  );
}
