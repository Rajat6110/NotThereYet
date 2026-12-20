/**
 * The built-in demo archive — the same launch state that `npm run db:seed`
 * writes. It is served only when no database is configured (a fresh clone,
 * a preview without secrets), so the site always renders something real
 * instead of an error page.
 */
import { DEMO_IMAGES } from "@/lib/demo-images";
import type { ArchiveSnapshot, Photo, Place, Trip } from "@/lib/archive/types";

const place = (
  id: string,
  name: string,
  country: string,
  region: string | null,
  lat: number,
  lng: number
): Place => ({ id, name, country, region, lat, lng });

const PLACES = {
  kyoto: place("loc-kyoto", "Kyoto", "Japan", "Kansai", 35.0116, 135.7681),
  reykjavik: place("loc-reykjavk", "Reykjavík", "Iceland", null, 64.1466, -21.9426),
  ladakh: place("loc-ladakh", "Ladakh", "India", "Ladakh", 34.1526, 77.5771),
  patagonia: place("loc-patagonia", "Patagonia", "Argentina", null, -50.3416, -72.3758),
  geiranger: place("loc-geiranger", "Geiranger", "Norway", "Møre og Romsdal", 62.1047, 7.206),
  manali: place("loc-manali", "Manali", "India", "Himachal Pradesh", 32.2396, 77.1887),
};

function photo(
  key: keyof typeof DEMO_IMAGES,
  trip: { slug: string; title: string },
  opts: { caption?: string; alive?: boolean; favourite?: boolean } = {}
): Photo {
  return {
    id: `demo-${key}`,
    url: DEMO_IMAGES[key],
    kind: "photo",
    caption: opts.caption ?? null,
    alt: opts.caption ?? null,
    width: 1600,
    height: 1067,
    isAlive: opts.alive ?? false,
    isFavourite: opts.favourite ?? false,
    tripSlug: trip.slug,
    tripTitle: trip.title,
  };
}

const ro = { id: "person-ro", name: "Ro", slug: "ro" };
const mei = { id: "person-mei", name: "Mei", slug: "mei" };

const kyotoRef = { slug: "winter-in-kyoto-2025", title: "Winter in Kyoto" };
const icelandRef = { slug: "iceland-low-season-2026", title: "Iceland, low season" };
const manaliRef = { slug: "manali-off-season", title: "Manali, off-season" };

const kyotoMedia = [
  photo("kyotoTorii", kyotoRef, { caption: "Fushimi Inari before the crowds.", favourite: true }),
  photo("kyotoStreet", kyotoRef, { caption: "The alley we kept walking down.", alive: true }),
  photo("trainRide", kyotoRef, { caption: "Morning train to Uji." }),
];
const icelandMedia = [
  photo("blackSand", icelandRef, { caption: "Reynisfjara. Stayed a little too near the water.", alive: true }),
  photo("icelandFalls", icelandRef, { caption: "Skógafoss from the side of the road." }),
  photo("lastLight", icelandRef, { caption: "Guesthouse window. 4pm.", favourite: true }),
];
const manaliMedia = [
  photo("highlandRoad", manaliRef, { caption: "The road that stays closed until June." }),
  photo("loneSummit", manaliRef, { caption: "Ro pretended not to shiver." }),
  photo("roadAhead", manaliRef, { caption: "Day two. Still no other cars.", alive: true }),
];

const TRIPS: Trip[] = [
  {
    id: "trip-manali",
    ...manaliRef,
    place: PLACES.manali,
    country: "India",
    region: "Himachal Pradesh",
    start: "2026-05-01T00:00:00.000Z",
    end: null,
    precision: "MONTH",
    description:
      "Four days of mist and empty cafés. The passes were still closed, so Ladakh waited again.",
    cover: manaliMedia[0],
    moods: ["TIRED"],
    people: [ro, mei],
    media: manaliMedia,
    memories: [],
  },
  {
    id: "trip-iceland",
    ...icelandRef,
    place: PLACES.reykjavik,
    country: "Iceland",
    region: "South Coast",
    start: "2026-02-03T00:00:00.000Z",
    end: "2026-02-10T00:00:00.000Z",
    precision: "EXACT",
    description: null,
    cover: icelandMedia[0],
    moods: ["FREE", "UNEXPECTED"],
    people: [ro],
    media: icelandMedia,
    memories: [],
  },
  {
    id: "trip-kyoto",
    ...kyotoRef,
    place: PLACES.kyoto,
    country: "Japan",
    region: "Kansai",
    start: "2025-12-14T00:00:00.000Z",
    end: "2025-12-24T00:00:00.000Z",
    precision: "EXACT",
    description:
      "Ten days at an unhurried pace. Mostly walking in circles around Gion, eating at the same noodle counter three times, and letting the rain decide the itinerary.",
    cover: kyotoMedia[0],
    moods: ["QUIET", "CURIOUS"],
    people: [mei],
    media: kyotoMedia,
    memories: [{ id: "mem-kyoto", content: "Felt good." }],
  },
];

export const DEMO_ARCHIVE: ArchiveSnapshot = {
  source: "demo",
  trips: TRIPS,
  destinations: [
    { id: "dest-kyoto", place: PLACES.kyoto, status: "BEEN", reason: null, image: null },
    {
      id: "dest-reykjavk",
      place: PLACES.reykjavik,
      status: "BEEN",
      reason: "It felt wider than I expected.",
      image: null,
    },
    { id: "dest-manali", place: PLACES.manali, status: "BEEN", reason: null, image: null },
    {
      id: "dest-ladakh",
      place: PLACES.ladakh,
      status: "DREAMING",
      reason: "I don't know why, it just feels like somewhere I need to see.",
      image: null,
    },
    {
      id: "dest-patagonia",
      place: PLACES.patagonia,
      status: "SOMEDAY",
      reason: "To stand somewhere that makes me small again.",
      image: null,
    },
    {
      id: "dest-geiranger",
      place: PLACES.geiranger,
      status: "PLANNING",
      reason: "Two friends, one small car. That's the entire plan.",
      image: null,
    },
  ],
  people: [
    {
      ...ro,
      photo: null,
      notes: "Always on time, no matter what the train does.",
      tripIds: ["trip-iceland", "trip-manali"],
    },
    { ...mei, photo: null, notes: "Shows up with food.", tripIds: ["trip-kyoto", "trip-manali"] },
  ],
  memories: [{ id: "mem-kyoto", content: "Felt good.", ...refOf(kyotoRef) }],
  learnings: [
    {
      id: "learning-one",
      content: "I don't need to see everything.",
      category: "ABOUT_MYSELF",
      ...refOf(manaliRef),
    },
  ],
  postcards: [
    {
      id: "card-iceland",
      message: "Remember this.",
      date: "2026-02-10T00:00:00.000Z",
      place: PLACES.reykjavik,
      image: icelandMedia[0].url,
      tripSlug: icelandRef.slug,
    },
    {
      id: "card-kyoto",
      message: "Come back.",
      date: "2025-12-24T00:00:00.000Z",
      place: PLACES.kyoto,
      image: null,
      tripSlug: kyotoRef.slug,
    },
  ],
  why: {
    content:
      "I don't completely know why I travel. I know that the version of me standing still for too long starts to feel borrowed. And I suspect that's allowed to be the whole answer for now.",
    version: 1,
    createdAt: "2025-12-30T00:00:00.000Z",
  },
};

function refOf(t: { slug: string; title: string }) {
  return { tripSlug: t.slug, tripTitle: t.title };
}

export const EMPTY_ARCHIVE: ArchiveSnapshot = {
  source: "empty",
  trips: [],
  destinations: [],
  people: [],
  memories: [],
  learnings: [],
  postcards: [],
  why: null,
};
