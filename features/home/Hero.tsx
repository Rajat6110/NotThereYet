import Link from "next/link";
import { Globe } from "@/components/globe/Globe";
import type { GlobePin, GlobePoint } from "@/components/globe/geo";
import type { ArchiveStats, Trip } from "@/lib/archive/types";
import { plural } from "@/lib/labels";

const LINES = ["Not there", "yet."];

/** The front door: the archive as a planet, the wordmark rising beside it. */
export function Hero({
  stats,
  waiting,
  latest,
  pins,
  route,
}: {
  stats: ArchiveStats;
  waiting: number;
  latest: Trip | null;
  pins: GlobePin[];
  route: GlobePoint[];
}) {
  let letterIndex = 0;
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden" aria-labelledby="hero-title">
      {/* the night sky behind everything */}
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_40%,#16294a_0%,#0b1422_55%,#070d17_100%)]"
        aria-hidden
      />

      <Globe
        pins={pins}
        route={route}
        focus={latest ? { lat: latest.place.lat, lng: latest.place.lng } : null}
        stars
        zoom={3.9}
        label={`A globe of the archive: ${plural(stats.places, "place")} visited, ${plural(waiting, "place")} still waiting.`}
        className="absolute inset-x-0 top-[6svh] -z-10 mx-auto aspect-square w-[150vw] max-w-none opacity-70 sm:w-[110vw] lg:left-auto lg:right-[-14vw] lg:top-1/2 lg:w-[min(64vw,64rem)] lg:-translate-y-1/2 lg:opacity-100"
      />

      <div className="pointer-events-none mx-auto flex min-h-[100svh] max-w-wide flex-col justify-end px-5 pb-14 pt-32 sm:px-8 lg:justify-center lg:pb-24">
        <h1
          id="hero-title"
          className="font-shout uppercase leading-[0.86] tracking-[0.005em] text-snow text-[clamp(4rem,12.5vw,9.5rem)]"
        >
          {LINES.map((line) => (
            <span key={line} className="block">
              {[...line].map((ch) => {
                const i = letterIndex++;
                return (
                  <span
                    key={i}
                    className={`wordmark-letter ${ch === "." ? "text-amber" : ""}`}
                    style={{ animationDelay: `${180 + i * 45}ms` }}
                  >
                    {ch === " " ? "\u00a0" : ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <div className="pointer-events-auto mt-8 max-w-md animate-rise [animation-delay:900ms]">
          <p className="font-serif text-[1.35rem] leading-snug text-snow/90">
            A personal record of places, people, and everything in between.
          </p>
          {stats.trips > 0 && (
            <p className="mt-3 text-[0.9375rem] text-mist">
              So far: {plural(stats.trips, "journey")} across {plural(stats.countries, "country", "countries")},{" "}
              {plural(stats.daysAway, "day")} away.
              {waiting > 0 && ` ${plural(waiting, "place")} still waiting.`}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/atlas"
              className="rounded-full bg-amber px-5 py-2.5 text-[0.9375rem] font-medium text-night transition-colors hover:bg-amber-soft"
            >
              Open the atlas
            </Link>
            {latest && (
              <Link
                href={`/trips/${latest.slug}`}
                className="rounded-full border border-snow/20 px-5 py-2.5 text-[0.9375rem] text-snow transition-colors hover:border-snow/50"
              >
                Latest: {latest.title}
              </Link>
            )}
          </div>
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-5 right-6 hidden text-xs text-mist/80 lg:block">
        Drag the globe to turn it
      </p>
    </section>
  );
}
