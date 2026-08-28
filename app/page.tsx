import type { Metadata } from "next";
import { getHome, getPeople, getWhy } from "@/lib/queries";
import { HERO_IMAGE } from "@/lib/demo-images";
import { Hero, HeroLatestCard, type HeroLatest } from "@/features/home/Hero";
import { Reveal } from "@/components/ui/Reveal";
import { NatureSection } from "@/components/ui/NatureSection";
import { NATURE } from "@/lib/demo-images";
import { ArrivalAndWhy } from "@/features/home/ArrivalAndWhy";
import { RecentTrips } from "@/features/home/RecentTrips";
import { UnexplainedMoment } from "@/features/home/UnexplainedMoment";
import { NextPlaces } from "@/features/home/NextPlaces";
import { PeopleStrip } from "@/features/home/PeopleStrip";
import { Numbers } from "@/features/home/Numbers";

export const metadata: Metadata = {
  title: "A personal travel archive",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [home, people, why] = await Promise.all([
    getHome(),
    getPeople().catch(() => []),
    getWhy().catch(() => null),
  ]);

  const latest = home.latest;
  // The front door is always the mountain frame — a fixed, HD, preloaded
  // LCP image (fast and composed), never whatever the latest trip happens to be.
  const heroImage = HERO_IMAGE;
  const heroAlt = "Snow-covered mountains under a night sky";
  const latestCard: HeroLatest = latest
    ? {
        title: latest.title,
        slug: latest.slug,
        // Cached rows are JSON-serialized: dates arrive as ISO strings,
        // which is exactly what dateRange() expects.
        start: latest.start_date as unknown as string,
        end: (latest.end_date as unknown as string) ?? null,
        image: latest.cover_media?.public_url ?? null,
      }
    : null;

  const alivePhotos = home.alive.aliveMedia.map((m) => ({
    url: m.public_url,
    caption: m.caption,
    content: null,
    kind: "photo" as const,
    tripTitle: m.trip?.title ?? null,
    tripSlug: m.trip?.slug ?? null,
  }));
  const aliveMemories = home.alive.memories.map((m) => ({
    url: null,
    caption: m.content,
    content: m.content,
    kind: "memory" as const,
    tripTitle: m.trip?.title ?? null,
    tripSlug: m.trip?.slug ?? null,
  }));
  const momentItems = [...alivePhotos, ...aliveMemories];

  return (
    <>
      <Hero
        image={heroImage}
        imageAlt={heroAlt}
        trips={home.stats.trips}
        places={home.stats.places}
        daysAway={home.stats.daysAway}
        latest={latestCard}
      />
      {latestCard && <HeroLatestCard latest={latestCard} />}

      <div className="relative">
        {/* The owner's favourite quote — sitting on its own landscape now, never
            on a flat colour. */}
        <NatureSection src={NATURE.valleyMist} alt="A quiet valley under soft light">
        <section className="mx-auto max-w-page px-4 pb-8 pt-24 text-center sm:px-6" aria-label="A favourite quote">
          <Reveal>
            <blockquote cite="The Secret Life of Walter Mitty">
              {[
                "To see the world, things dangerous to come to,",
                "to see behind walls, draw closer,",
                "to find each other, and to feel.",
              ].map((line) => (
                <span
                  key={line}
                  className="display mx-auto block max-w-3xl italic leading-[1.3] text-paper/90 text-[clamp(1.15rem,2.4vw,1.8rem)]"
                >
                  {line}
                </span>
              ))}
              <span className="display mx-auto mt-1 block max-w-3xl italic leading-[1.3] text-ochre-bright text-[clamp(1.15rem,2.4vw,1.8rem)]">
                That is the purpose of life.
              </span>
              <footer className="mt-5 text-meta-sm uppercase tracking-meta text-forest-mist">
                — THE SECRET LIFE OF WALTER MITTY
              </footer>
            </blockquote>
            <span
              className="mx-auto mt-8 block h-px w-16 bg-ochre/40"
              aria-hidden
            />
          </Reveal>
        </section>
        </NatureSection>

        <ArrivalAndWhy
          memory={momentItems[0]?.content ?? null}
          whyContent={why?.content ?? null}
          whyVersion={why?.version ?? null}
        />
        <RecentTrips trips={home.trips} />
        <UnexplainedMoment items={momentItems} />
        <NextPlaces places={home.nextPlaces} />
        <PeopleStrip people={people} />
        <Numbers n={home.stats} />
      </div>
    </>
  );
}