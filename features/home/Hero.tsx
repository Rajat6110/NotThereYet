import { HeroZoom } from "@/components/ui/HeroZoom";
import Link from "next/link";
import { dateRange } from "@/lib/dates";

export type HeroLatest = {
  title: string;
  slug: string;
  start: string;
  end: string | null;
  image: string | null;
} | null;

export function Hero({
  image,
  imageAlt,
  trips,
  places,
  daysAway,
  latest,
}: {
  image?: string | null;
  imageAlt?: string | null;
  trips: number;
  places: number;
  daysAway: number;
  latest: HeroLatest;
}) {
  return (
    <section
      className="relative h-[96svh] min-h-[40rem] overflow-hidden"
      aria-label="The archive opens"
    >
      <HeroZoom
        src={image ?? ""}
        alt={imageAlt ?? "Snow-covered mountains under a night sky"}
        priority={Boolean(image)}
      />
      {!image && <div className="absolute inset-0 bg-forest-deep" aria-hidden />}

      {/* the scrim: dark toward the bottom, clear toward the top — everything
          sitting on the photo keeps its contrast */}
      <div
        className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-forest-deep via-forest-deep/55 to-transparent"
        aria-hidden
      />

      <div className="absolute inset-x-0 top-0">
        <div className="mx-auto flex max-w-page items-center justify-between px-4 pt-6 sm:px-6">
          <Link
            href="/"
            className="font-shout text-sm uppercase tracking-[0.14em] text-paper/90 transition-colors hover:text-ochre-bright sm:text-base"
            aria-label="NOT THERE YET. — home"
          >
            NOT THERE YET<span className="text-ochre-bright">.</span>
          </Link>
          <Link
            href="/admin/login"
            className="text-meta-sm uppercase tracking-meta text-paper/60 transition-colors hover:text-ochre-bright"
          >
            THE STUDIO →
          </Link>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[4.5rem] sm:bottom-16">
        <div className="mx-auto max-w-page px-4 sm:px-6">
          {/* The wordmark — the one shout face on the site, oversized, tight,
              dead honest. */}
          <h1 className="font-shout uppercase leading-[0.88] text-paper drop-shadow-[0_3px_24px_rgba(16,24,19,0.9)] text-[clamp(3.6rem,11vw,10.5rem)]">
            NOT THERE
            <br />
            YET<span className="text-ochre-bright">.</span>
          </h1>
          <p
            className="quote-line mt-5 max-w-xl font-sans text-[0.95rem] leading-relaxed text-paper/75 sm:text-base"
            style={{ animationDelay: "500ms" }}
          >
            A personal record of places, people, and everything in between.
          </p>
        </div>
      </div>

      {/* The stat bar — a dark strip across the photo's base, real numbers
          only, set the same way the Journey page sets them. */}
      <div className="absolute inset-x-0 bottom-0 border-t border-paper/10 bg-forest-deep/85 backdrop-blur-sm">
        <dl className="mx-auto grid max-w-page grid-cols-3 divide-x divide-paper/10">
          {[
            { v: places, l: "PLACES SEEN" },
            { v: trips, l: "JOURNEYS TAKEN" },
            { v: daysAway, l: "DAYS AWAY" },
          ].map((s) => (
            <div key={s.l} className="flex flex-col items-center px-2 py-4 text-center sm:py-5">
              <dd className="display text-3xl text-paper sm:text-4xl">
                {s.v.toLocaleString()}
              </dd>
              <dt className="mt-1 text-[0.6rem] uppercase tracking-meta text-forest-mist sm:text-meta-sm">
                {s.l}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** The floating card — the latest real journey, breaking out of the photo. */
export function HeroLatestCard({
  latest,
}: {
  latest: NonNullable<import("@/features/home/Hero").HeroLatest>;
}) {
  return (
    <Link
      href={`/trips/${latest.slug}`}
      className="group relative z-20 mx-auto -mt-12 flex w-[calc(100%-2.5rem)] max-w-md items-center gap-4 border border-paper/15 bg-[#0e1410]/85 p-4 shadow-deep backdrop-blur-md transition-all duration-700 ease-drift hover:-translate-y-1 sm:-mt-14 sm:ml-auto sm:mr-8 sm:w-96"
    >
      {latest.image && (
        <span className="relative block h-16 w-16 shrink-0 overflow-hidden bg-forest-deep/60 sm:h-20 sm:w-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={latest.image}
            alt=""
            className="h-full w-full object-cover transition-transform duration-1000 ease-drift group-hover:scale-110"
            loading="lazy"
          />
        </span>
      )}
      <span className="min-w-0">
        <span className="eyebrow block text-ochre-bright">LATEST JOURNEY</span>
        <span className="mt-1 block truncate font-serif text-xl text-paper transition-colors group-hover:text-ochre-bright sm:text-2xl">
          {latest.title}
        </span>
        <span className="mt-0.5 block text-meta-sm uppercase text-paper/60">
          {dateRange(latest.start, latest.end)} · OPEN THE CHAPTER →
        </span>
      </span>
    </Link>
  );
}

