import { prisma, requestScope } from "@/lib/prisma";
import { daysBetween } from "@/lib/dates";
import { DEMO_ARCHIVE, EMPTY_ARCHIVE } from "@/lib/archive/demo";
import type {
  ArchiveSnapshot,
  ArchiveStats,
  Destination,
  Photo,
  Place,
  Trip,
} from "@/lib/archive/types";

/**
 * The public archive is small (one person's diary), so the whole published
 * part of it is read in ONE pass of seven queries and kept in memory as a
 * snapshot. Every public page derives its view from that snapshot.
 *
 * Why: the old code ran 6–10 queries per page view, each through a fresh
 * TCP connection from the Worker with retries, and its `unstable_cache`
 * layer did nothing on Cloudflare (no incremental cache is configured), so
 * every navigation waited on the database. Now a page view costs zero
 * queries while the snapshot is warm.
 *
 *  · warm for SNAPSHOT_TTL_MS; studio mutations drop it immediately;
 *  · concurrent misses share one in-flight load;
 *  · if a reload fails, the last good snapshot keeps being served;
 *  · with no database configured at all, the built-in demo archive is used.
 */
const SNAPSHOT_TTL_MS = 60_000;

type CacheState = {
  value: ArchiveSnapshot | null;
  loadedAt: number;
  inflight: Promise<ArchiveSnapshot> | null;
};

// On Workers an in-flight load belongs to the request that started it (its
// sockets can't serve anyone else), so concurrent requests each load their
// own copy; on Node they share one.
const inflightByRequest = new WeakMap<object, Promise<ArchiveSnapshot>>();

const globalCache = globalThis as unknown as { __nty_archive?: CacheState };
const cache: CacheState = (globalCache.__nty_archive ??= {
  value: null,
  loadedAt: 0,
  inflight: null,
});

/** Drop the warm snapshot — called by every studio mutation. */
export function invalidateArchive() {
  cache.value = null;
  cache.loadedAt = 0;
}

export async function getArchive(): Promise<ArchiveSnapshot> {
  const fresh = cache.value && Date.now() - cache.loadedAt < SNAPSHOT_TTL_MS;
  if (fresh) return cache.value!;
  const scope = requestScope();
  if (scope) {
    let p = inflightByRequest.get(scope);
    if (!p) {
      p = load();
      inflightByRequest.set(scope, p);
    }
    return p;
  }
  cache.inflight ??= load().finally(() => {
    cache.inflight = null;
  });
  return cache.inflight;
}

function load(): Promise<ArchiveSnapshot> {
  return loadSnapshot()
      .then((snapshot) => {
        cache.value = snapshot;
        cache.loadedAt = Date.now();
        return snapshot;
      })
      .catch((error: unknown) => {
        const message = String((error as Error)?.message ?? error);
        if (/no connection string/i.test(message)) {
          // No database configured — show the demo archive.
          cache.value = DEMO_ARCHIVE;
          cache.loadedAt = Date.now();
          return DEMO_ARCHIVE;
        }
        console.error("[archive] could not load the snapshot:", message);
        // Keep serving the last good copy; retry soon rather than every request.
        if (cache.value) {
          cache.loadedAt = Date.now() - SNAPSHOT_TTL_MS + 10_000;
          return cache.value;
        }
        return EMPTY_ARCHIVE;
      });
}

// ── Loading ─────────────────────────────────────────────────────────

type DbLocation = {
  id: string;
  name: string;
  country: string;
  region: string | null;
  latitude: number;
  longitude: number;
};
type DbMedia = {
  id: string;
  public_url: string;
  media_type: string;
  caption: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  is_alive: boolean;
  is_favourite: boolean;
};

const toPlace = (l: DbLocation): Place => ({
  id: l.id,
  name: l.name,
  country: l.country,
  region: l.region,
  lat: l.latitude,
  lng: l.longitude,
});

const toPhoto = (m: DbMedia, trip: { slug: string; title: string } | null): Photo => ({
  id: m.id,
  url: m.public_url,
  kind: m.media_type === "video" ? "video" : "photo",
  caption: m.caption,
  alt: m.alt_text ?? m.caption,
  width: m.width,
  height: m.height,
  isAlive: m.is_alive,
  isFavourite: m.is_favourite,
  tripSlug: trip?.slug ?? null,
  tripTitle: trip?.title ?? null,
});

const iso = (d: Date | null | undefined) => (d ? new Date(d).toISOString() : null);

async function loadSnapshot(): Promise<ArchiveSnapshot> {
  const published = { status: "PUBLISHED" as const };
  const [trips, destinations, people, memories, learnings, postcards, why] = await Promise.all([
    prisma.trip.findMany({
      where: published,
      orderBy: { start_date: "desc" },
      include: {
        location: true,
        cover_media: true,
        moods: { include: { mood: true } },
        people: { include: { person: { select: { id: true, name: true, slug: true } } } },
        media: { orderBy: { created_at: "asc" } },
        memories: { orderBy: { created_at: "asc" } },
      },
    }),
    prisma.destination.findMany({ orderBy: { created_at: "asc" }, include: { location: true } }),
    prisma.person.findMany({
      orderBy: { created_at: "asc" },
      include: { trips: { where: { trip: published }, select: { trip_id: true } } },
    }),
    // Loose memories, or memories of published journeys — never of drafts.
    prisma.memory.findMany({
      where: { OR: [{ trip_id: null }, { trip: published }] },
      orderBy: { created_at: "desc" },
      include: { trip: { select: { slug: true, title: true } } },
    }),
    prisma.learning.findMany({
      orderBy: { created_at: "desc" },
      include: { trip: { select: { slug: true, title: true, status: true } } },
    }),
    prisma.postcard.findMany({
      orderBy: { date: "desc" },
      include: {
        location: true,
        media: { select: { public_url: true } },
        trip: { select: { slug: true, status: true } },
      },
    }),
    prisma.whyTravel.findFirst({ where: { is_current: true } }),
  ]);

  const tripViews: Trip[] = trips.map((t) => {
    const ref = { slug: t.slug, title: t.title };
    const media = t.media.map((m) => toPhoto(m, ref));
    const coverRow = t.cover_media ?? t.media.find((m) => m.is_cover) ?? t.media[0] ?? null;
    return {
      id: t.id,
      slug: t.slug,
      title: t.title,
      place: toPlace(t.location),
      country: t.country,
      region: t.region,
      start: iso(t.start_date)!,
      end: iso(t.end_date),
      precision: t.date_precision,
      description: t.description,
      cover: coverRow ? toPhoto(coverRow, ref) : null,
      moods: t.moods.map((m) => m.mood.name),
      people: t.people.map((p) => p.person),
      media,
      memories: t.memories
        .filter((m) => m.content)
        .map((m) => ({ id: m.id, content: m.content as string })),
    };
  });

  return {
    source: "database",
    trips: tripViews,
    destinations: destinations.map(
      (d): Destination => ({
        id: d.id,
        place: toPlace(d.location),
        status: d.status,
        reason: d.reason,
        image: d.cover_image,
      })
    ),
    people: people.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      photo: p.photo_url,
      notes: p.notes,
      tripIds: p.trips.map((t) => t.trip_id),
    })),
    memories: memories
      .filter((m) => m.content)
      .map((m) => ({
        id: m.id,
        content: m.content as string,
        tripSlug: m.trip?.slug ?? null,
        tripTitle: m.trip?.title ?? null,
      })),
    learnings: learnings.map((l) => {
      const visible = l.trip?.status === "PUBLISHED";
      return {
        id: l.id,
        content: l.content,
        category: l.category,
        tripSlug: visible ? l.trip!.slug : null,
        tripTitle: visible ? l.trip!.title : null,
      };
    }),
    postcards: postcards.map((c) => ({
      id: c.id,
      message: c.message,
      date: iso(c.date)!,
      place: c.location ? toPlace(c.location) : null,
      image: c.media?.public_url ?? null,
      tripSlug: c.trip?.status === "PUBLISHED" ? c.trip.slug : null,
    })),
    why: why
      ? { content: why.content, version: why.version, createdAt: iso(why.created_at)! }
      : null,
  };
}

// ── Views ───────────────────────────────────────────────────────────

export function statsOf(a: ArchiveSnapshot): ArchiveStats {
  const media = a.trips.flatMap((t) => t.media);
  const beenPlaces = new Set([
    ...a.destinations.filter((d) => d.status === "BEEN").map((d) => d.place.id),
    ...a.trips.map((t) => t.place.id),
  ]);
  return {
    trips: a.trips.length,
    places: beenPlaces.size,
    daysAway: a.trips.reduce((sum, t) => sum + daysBetween(t.start, t.end), 0),
    people: a.people.filter((p) => p.tripIds.length > 0).length,
    photos: media.filter((m) => m.kind === "photo").length,
    videos: media.filter((m) => m.kind === "video").length,
    countries: new Set(a.trips.map((t) => t.country)).size,
  };
}

export async function getTripBySlug(slug: string) {
  const a = await getArchive();
  const index = a.trips.findIndex((t) => t.slug === slug);
  if (index === -1) return null;
  // Trips are newest first: the "next" chapter is the older one.
  return {
    trip: a.trips[index],
    newer: a.trips[index - 1] ?? null,
    older: a.trips[index + 1] ?? null,
  };
}

export async function getPersonBySlug(slug: string) {
  const a = await getArchive();
  const person = a.people.find((p) => p.slug === slug);
  if (!person) return null;
  return { person, trips: a.trips.filter((t) => person.tripIds.includes(t.id)) };
}

/** Been places as chapters, each with its journeys (oldest first). */
export function beenChapters(a: ArchiveSnapshot) {
  const byPlace = new Map<string, Trip[]>();
  for (const t of a.trips) {
    const list = byPlace.get(t.place.id) ?? [];
    list.unshift(t);
    byPlace.set(t.place.id, list);
  }
  const been = a.destinations.filter((d) => d.status === "BEEN");
  // A published trip whose place never got a destination row still counts.
  for (const [placeId, trips] of byPlace) {
    if (!been.some((d) => d.place.id === placeId)) {
      been.push({ id: `trip-place-${placeId}`, place: trips[0].place, status: "BEEN", reason: null, image: null });
    }
  }
  return been
    .map((d) => ({ ...d, trips: byPlace.get(d.place.id) ?? [] }))
    .sort((x, y) => (y.trips.at(-1)?.start ?? "").localeCompare(x.trips.at(-1)?.start ?? ""));
}

const NEXT_ORDER = ["BOOKED", "PLANNING", "SOMEDAY", "DREAMING"] as const;

export function nextPlaces(a: ArchiveSnapshot) {
  return a.destinations
    .filter((d) => d.status !== "BEEN")
    .sort(
      (x, y) =>
        NEXT_ORDER.indexOf(x.status as (typeof NEXT_ORDER)[number]) -
        NEXT_ORDER.indexOf(y.status as (typeof NEXT_ORDER)[number])
    );
}

export function alivePhotos(a: ArchiveSnapshot) {
  return a.trips.flatMap((t) => t.media.filter((m) => m.isAlive));
}

/** Pins for the globe: every place, Been or still open. */
export function atlasPins(a: ArchiveSnapshot) {
  const chapters = beenChapters(a);
  const pins = [
    ...chapters.map((c) => ({
      id: c.id,
      name: c.place.name,
      country: c.place.country,
      lat: c.place.lat,
      lng: c.place.lng,
      status: c.status,
      reason: c.reason,
      trips: c.trips.map((t) => ({ slug: t.slug, title: t.title, start: t.start, end: t.end, precision: t.precision })),
      image: c.image ?? c.trips[0]?.cover?.url ?? null,
    })),
    ...nextPlaces(a).map((d) => ({
      id: d.id,
      name: d.place.name,
      country: d.place.country,
      lat: d.place.lat,
      lng: d.place.lng,
      status: d.status,
      reason: d.reason,
      trips: [] as { slug: string; title: string; start: string; end: string | null; precision: "EXACT" | "MONTH" }[],
      image: d.image,
    })),
  ];
  // Places saved without coordinates sit at 0,0 — leave them off the globe.
  return pins.filter((p) => !(p.lat === 0 && p.lng === 0));
}

/** The journey line drawn across the globe, oldest trip first. */
export function journeyRoute(a: ArchiveSnapshot) {
  return [...a.trips]
    .reverse()
    .filter((t) => !(t.place.lat === 0 && t.place.lng === 0))
    .map((t) => ({ lat: t.place.lat, lng: t.place.lng }));
}

export type AtlasPin = ReturnType<typeof atlasPins>[number];
export type BeenChapter = ReturnType<typeof beenChapters>[number];

/** Admin-only: every Why version, newest first. */
export async function getWhyVersions() {
  return prisma.whyTravel.findMany({ orderBy: { version: "desc" } });
}
