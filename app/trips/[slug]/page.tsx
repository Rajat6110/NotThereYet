import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTripBySlug } from "@/lib/queries";
import { Reveal } from "@/components/ui/Reveal";
import { MediaBackdrop } from "@/components/media/MediaBackdrop";
import { dateRange, daysBetween } from "@/lib/dates";

export const metadata: Metadata = { title: "Journey" };

export const dynamic = "force-dynamic";

export default async function TripPage({ params }: { params: { slug: string } }) {
  const trip = await getTripBySlug(params.slug);
  if (!trip) notFound();

  const cover = trip.cover_media ?? trip.media[0] ?? null;
  const peopleCount = trip.people.length;
  const photoCount = trip.media.filter((m) => m.media_type === "photo").length;
  const videoCount = trip.media.filter((m) => m.media_type === "video").length;
  const dayCount = daysBetween(trip.start_date, trip.end_date);

  const bodyMedia = trip.media.filter((m) => m.id !== cover?.id);

  return (
    <article className="bg-paper paper-grain">
      {/* Cover — full-bleed, immersive. The one cinematic moment per chapter:
          a slow drift over the frame (or a real loop if the cover is film).
          No text sits on it, so no scrim is needed and nothing competes. */}
      {cover && (
        <section className="relative aspect-[16/9] max-h-[76svh] w-full overflow-hidden bg-forest-deep sm:aspect-[21/9]">
          <MediaBackdrop
            src={cover.public_url}
            alt={cover.caption ?? trip.title}
            videoSrc={cover.media_type === "video" ? cover.public_url : null}
            priority
            className="ken-burns-host"
          />
          {/* a whisper of grade so the frame melts into the page below */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-paper/90 to-transparent"
            aria-hidden
          />
        </section>
      )}

      <header className="mx-auto max-w-page px-4 pt-14 sm:px-6">
        <Reveal>
          <p className="eyebrow text-moss">
            {trip.location.name.toUpperCase()} · {trip.country.toUpperCase()}
            {trip.region ? ` · ${trip.region.toUpperCase()}` : ""}
          </p>
          <h1 className="display mt-4 max-w-4xl text-display text-forest">{trip.title}</h1>
        </Reveal>

        <Reveal delay={120}>
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4 border-y border-paper-line py-5">
            {[
              { dt: "WHEN", dd: dateRange(trip.start_date, trip.end_date) },
              { dt: "DAYS", dd: String(dayCount) },
              { dt: "PEOPLE", dd: String(peopleCount) },
              { dt: "PHOTOS", dd: String(photoCount) },
              ...(videoCount ? [{ dt: "VIDEOS", dd: String(videoCount) }] : []),
            ].map((s) => (
              <div key={s.dt}>
                <dt className="text-meta-sm uppercase text-ink/45">{s.dt}</dt>
                <dd className="mt-1 text-meta uppercase text-forest">{s.dd}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {trip.moods.length > 0 && (
          <Reveal delay={180}>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              {trip.moods.map((m) => (
                <li key={m.mood_id} className="text-meta-sm uppercase tracking-hair text-moss">
                  {m.mood.name}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </header>

      {trip.description && (
        <section className="mx-auto max-w-page px-4 pt-12 sm:px-6">
          <Reveal>
            <p className="max-w-measure font-serif text-pull italic leading-relaxed text-ink/85">
              {trip.description}
            </p>
          </Reveal>
        </section>
      )}

      {/* The body — a deliberate rhythm, not a mechanical image/text loop */}
      {bodyMedia.length > 0 && (
        <section className="mx-auto max-w-page px-4 py-16 sm:px-6" aria-label="Photographs from this journey">
          <div className="space-y-16">
            {bodyMedia.map((m, i) => {
              const full = i % 3 === 0;
              const partner = i % 3 === 1 ? bodyMedia[i + 1] : null;
              if (partner) {
                return (
                  <Reveal key={m.id}>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <figure>
                        <div className="relative aspect-[4/3] overflow-hidden bg-paper-c">
                          <Image src={m.public_url} alt={m.caption ?? ""} fill sizes="(min-width: 72rem) 34rem, 92vw" className="object-cover" loading="lazy" />
                        </div>
                        {m.caption && <figcaption className="mt-2 font-serif italic text-ink/70">{m.caption}</figcaption>}
                      </figure>
                      <figure className="mt-8 sm:mt-14">
                        <div className="relative aspect-[4/3] overflow-hidden bg-paper-c">
                          <Image src={partner.public_url} alt={partner.caption ?? ""} fill sizes="(min-width: 72rem) 34rem, 92vw" className="object-cover" loading="lazy" />
                        </div>
                        {partner.caption && <figcaption className="mt-2 font-serif italic text-ink/70">{partner.caption}</figcaption>}
                      </figure>
                    </div>
                  </Reveal>
                );
              }
              if (full) {
                return (
                  <Reveal key={m.id}>
                    <figure className="mx-auto max-w-4xl">
                      <div className="relative aspect-[16/10] overflow-hidden bg-paper-c">
                        <Image src={m.public_url} alt={m.caption ?? ""} fill sizes="(min-width: 72rem) 56rem, 92vw" className="object-cover" loading="lazy" />
                      </div>
                      {m.caption && <figcaption className="mt-3 font-serif italic text-ink/70">{m.caption}</figcaption>}
                    </figure>
                  </Reveal>
                );
              }
              return (
                <Reveal key={m.id}>
                  <figure className="mx-auto max-w-measure">
                    <div className="relative aspect-[4/5] overflow-hidden bg-paper-c">
                      <Image src={m.public_url} alt={m.caption ?? ""} fill sizes="(min-width: 72rem) 38rem, 92vw" className="object-cover" loading="lazy" />
                    </div>
                    {m.caption && <figcaption className="mt-3 font-serif italic text-ink/70">{m.caption}</figcaption>}
                  </figure>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {trip.memories.length > 0 && (
        <section className="mx-auto max-w-page px-4 pb-20 sm:px-6" aria-label="Memories from this journey">
          <div className="mx-auto max-w-measure space-y-8">
            {trip.memories.map((mem) => (
              <Reveal key={mem.id}>
                <blockquote className="border-l-2 border-ochre/40 pl-6 font-serif text-2xl italic leading-snug text-forest">
                  “{mem.content}”
                </blockquote>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {trip.people.length > 0 && (
        <section className="border-t border-paper-line bg-paper-b py-12">
          <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-10 gap-y-3 px-4 sm:px-6">
            <span className="eyebrow text-moss">ALONGSIDE</span>
            {trip.people.map((p) => (
              <Link
                key={p.person_id}
                href={`/alongside/${p.person.slug}`}
                className="font-serif text-2xl text-forest transition-colors hover:text-ochre"
              >
                {p.person.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav className="mx-auto max-w-page px-4 py-12 sm:px-6" aria-label="More journeys">
        <Link href="/memories" className="text-meta-sm uppercase text-moss transition-colors hover:text-ochre">
          ← ALL JOURNEYS
        </Link>
      </nav>
    </article>
  );
}