import { prisma } from "@/lib/prisma";
import { Prisma, DestinationStatus } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { daysBetween } from "@/lib/dates";
import { ARCHIVE_TAGS } from "@/lib/cache";

/** The public archive never filters by user — it is one owner's diary. */

const publishedTripWhere = { status: "PUBLISHED" as const };

/**
 * Public reads are cached (and re-validated by tag on every studio mutation),
 * so repeat page loads do not wait on a round-trip to the database.
 */
const TAGS = {
  trips: [ARCHIVE_TAGS[0]] as string[],
  destinations: [ARCHIVE_TAGS[1]] as string[],
  people: [ARCHIVE_TAGS[2]] as string[],
  media: [ARCHIVE_TAGS[3]] as string[],
  memories: [ARCHIVE_TAGS[4]] as string[],
  postcards: [ARCHIVE_TAGS[5]] as string[],
  learnings: [ARCHIVE_TAGS[6]] as string[],
  why: [ARCHIVE_TAGS[7]] as string[],
  all: ARCHIVE_TAGS as unknown as string[],
};
const CACHE_TTL = 600; // safety net; mutations normally bust via tags

async function rawArchiveStats() {
  const [trips, places, days, people, photos, videos] = await Promise.all([
    prisma.trip.count({ where: publishedTripWhere }),
    prisma.destination.count({ where: { status: DestinationStatus.BEEN } }),
    prisma.trip.findMany({
      where: publishedTripWhere,
      select: { start_date: true, end_date: true },
    }),
    prisma.person.count(),
    prisma.media.count({ where: { media_type: "photo" } }),
    prisma.media.count({ where: { media_type: "video" } }),
  ]);

  const daysAway = days.reduce((sum, t) => sum + daysBetween(t.start_date, t.end_date), 0);

  return { trips, places, daysAway, people, photos, videos };
}
export const getArchiveStats = unstable_cache(rawArchiveStats, ["archive-stats"], {
  tags: TAGS.all,
  revalidate: CACHE_TTL,
});

async function rawPublicTrips() {
  return prisma.trip.findMany({
    where: publishedTripWhere,
    orderBy: [{ start_date: "desc" }],
    include: {
      location: true,
      cover_media: true,
      moods: { include: { mood: true } },
      people: { include: { person: true } },
      _count: { select: { media: true } },
    },
  });
}
export const getPublicTrips = unstable_cache(rawPublicTrips, ["public-trips"], {
  tags: [...TAGS.trips, ...TAGS.destinations, ...TAGS.people, ...TAGS.media],
  revalidate: CACHE_TTL,
});

async function rawTripBySlug(slug: string) {
  return prisma.trip.findUnique({
    where: { slug },
    include: {
      location: true,
      cover_media: true,
      moods: { include: { mood: true } },
      people: { include: { person: true } },
      media: { orderBy: { created_at: "asc" } },
      memories: true,
    },
  });
}
export const getTripBySlug = (slug: string) =>
  unstable_cache(async () => rawTripBySlug(slug), [`trip-${slug}`], {
    tags: TAGS.all,
    revalidate: CACHE_TTL,
  })();

async function rawDestinations() {
  return prisma.destination.findMany({
    orderBy: [{ status: "asc" }, { created_at: "asc" }],
    include: { location: true },
  });
}
export const getDestinations = unstable_cache(rawDestinations, ["destinations"], {
  tags: TAGS.destinations,
  revalidate: CACHE_TTL,
});

/** Been places rendered as chapters — each carries its trips. */
async function rawBeenChapters() {
  const been = await prisma.destination.findMany({
    where: { status: DestinationStatus.BEEN },
    include: {
      location: true,
    },
  });
  const trips = await prisma.trip.findMany({
    where: publishedTripWhere,
    orderBy: { start_date: "asc" },
    include: { cover_media: true },
  });
  return been.map((d) => ({
    ...d,
    trips: trips.filter((t) => t.location_id === d.location_id),
    firstVisit: trips.filter((t) => t.location_id === d.location_id)[0]?.start_date ?? null,
    lastVisit: [...trips.filter((t) => t.location_id === d.location_id)]
      .sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime())[0]?.start_date ?? null,
  }));
}
export const getBeenChapters = unstable_cache(rawBeenChapters, ["been-chapters"], {
  tags: [...TAGS.destinations, ...TAGS.trips],
  revalidate: CACHE_TTL,
});

async function rawNextPlaces() {
  return prisma.destination.findMany({
    where: { status: { not: DestinationStatus.BEEN } },
    orderBy: { status: "asc" },
    include: { location: true },
  });
}
export const getNextPlaces = unstable_cache(rawNextPlaces, ["next-places"], {
  tags: TAGS.destinations,
  revalidate: CACHE_TTL,
});

async function rawAliveItems() {
  const [aliveMedia, memories] = await Promise.all([
    prisma.media.findMany({
      where: { is_alive: true },
      orderBy: { created_at: "desc" },
      include: { trip: { select: { slug: true, title: true } } },
    }),
    prisma.memory.findMany({
      orderBy: { created_at: "desc" },
      include: {
        trip: { select: { slug: true, title: true } },
        media: true,
      },
    }),
  ]);
  return { aliveMedia, memories };
}
export const getAliveItems = unstable_cache(rawAliveItems, ["alive-items"], {
  tags: [...TAGS.media, ...TAGS.memories],
  revalidate: CACHE_TTL,
});

async function rawLearnings() {
  return prisma.learning.findMany({ orderBy: { created_at: "desc" } });
}
export const getLearnings = unstable_cache(rawLearnings, ["learnings"], {
  tags: TAGS.learnings,
  revalidate: CACHE_TTL,
});

async function rawPostcards() {
  return prisma.postcard.findMany({
    orderBy: { date: "desc" },
    include: { location: true, media: true, trip: { select: { slug: true } } },
  });
}
export const getPostcards = unstable_cache(rawPostcards, ["postcards"], {
  tags: TAGS.postcards,
  revalidate: CACHE_TTL,
});

async function rawPeople() {
  return prisma.person.findMany({
    orderBy: { created_at: "asc" },
    include: {
      trips: {
        include: { trip: { include: { location: true } } },
      },
    },
  });
}
export const getPeople = unstable_cache(rawPeople, ["people"], {
  tags: [...TAGS.people, ...TAGS.trips],
  revalidate: CACHE_TTL,
});

async function rawPersonBySlug(slug: string) {
  return prisma.person.findUnique({
    where: { slug },
    include: {
      trips: { include: { trip: { include: { location: true, cover_media: true } } } },
    },
  });
}
export const getPersonBySlug = (slug: string) =>
  unstable_cache(async () => rawPersonBySlug(slug), [`person-${slug}`], {
    tags: [...TAGS.people, ...TAGS.trips],
    revalidate: CACHE_TTL,
  })();

async function rawWhy() {
  return prisma.whyTravel.findFirst({ where: { is_current: true } });
}
export const getWhy = unstable_cache(rawWhy, ["why-current"], {
  tags: TAGS.why,
  revalidate: CACHE_TTL,
});

export async function getWhyVersions() {
  return prisma.whyTravel.findMany({ orderBy: { version: "desc" } });
}

export async function getHome() {
  try {
    const [trips, stats, postcards, alive, learning, nextPlaces] = await Promise.all([
      getPublicTrips(),
      getArchiveStats(),
      getPostcards(),
      getAliveItems(),
      getLearnings(),
      getNextPlaces(),
    ]);
    const latest = trips[0] ?? null;
    return { trips, stats, postcards, alive, learning, nextPlaces, latest, why: null };
  } catch {
    // The archive must never hard-crash on a transient database blip.
    // Fall back to a quiet-but-complete "almost nothing here yet" state —
    // the homepage is the landing page, and it always renders.
    const empty = {
      trips: 0,
      places: 0,
      daysAway: 0,
      people: 0,
      photos: 0,
      videos: 0,
    };
    return {
      trips: [],
      stats: empty,
      postcards: [],
      alive: { aliveMedia: [], memories: [] },
      learning: [],
      nextPlaces: [],
      latest: null,
      why: null,
    };
  }
}

export type PublicTrip = Prisma.PromiseReturnType<typeof getPublicTrips>[number];
export type TripDetail = NonNullable<Prisma.PromiseReturnType<typeof getTripBySlug>>;
export type BeenChapter = Prisma.PromiseReturnType<typeof getBeenChapters>[number];