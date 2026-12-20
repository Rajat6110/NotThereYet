import { PrismaClient, TripStatus, DestinationStatus, DatePrecision } from "@prisma/client";
import { DEMO_IMAGES } from "../lib/demo-images";
import { seedOwnerId } from "../lib/owner";

const prisma = new PrismaClient();

async function main() {
  const userId = seedOwnerId();

  const owner = await prisma.user.upsert({
    where: { id: userId },
    update: { email: process.env.SEED_OWNER_EMAIL ?? "owner@example.com" },
    create: {
      id: userId,
      email: process.env.SEED_OWNER_EMAIL ?? "owner@example.com",
      name: process.env.SEED_OWNER_NAME ?? "The owner",
    },
  });

  // ── Reset mode: wipe only the seeded rows so the script stays re-runnable.
  const DEMO_SLUGS = ["winter-in-kyoto-2025", "iceland-low-season-2026", "manali-off-season"];
  if (process.env.RESET_DEMO === "1") {
    // Rows with fixed demo ids would otherwise survive the trip delete (their
    // trip_id is just nulled) and make the re-seed fail on a duplicate id.
    await prisma.memory.deleteMany({ where: { id: { in: ["mem-kyoto"] } } });
    await prisma.postcard.deleteMany({ where: { id: { in: ["card-kyoto", "card-iceland"] } } });
    await prisma.learning.deleteMany({ where: { id: { in: ["learning-one"] } } });
    await prisma.whyTravel.deleteMany({ where: { id: { in: ["why-2025"] } } });
    await prisma.trip.updateMany({ where: { slug: { in: DEMO_SLUGS } }, data: { cover_media_id: null } });
    await prisma.media.deleteMany({ where: { storage_path: { startsWith: "demo/" } } });
    await prisma.trip.deleteMany({ where: { slug: { in: DEMO_SLUGS } } });
    await prisma.destination.deleteMany({ where: { location: { name: { in: ["Kyoto", "Reykjavík", "Ladakh", "Patagonia", "Geiranger"] } } } });
  }

  const existingTrips = await prisma.trip.count();
  if (existingTrips > 0) {
    console.log("An archive already exists — skipping demo seed. (Set RESET_DEMO=1 to rebuild it.)");
    return;
  }

  // ── Moods ────────────────────────────────────────────────────────────
  const moods = ["FREE", "QUIET", "HAPPY", "CHAOTIC", "CURIOUS", "UNEXPECTED", "TIRED", "LOST", "WIDE-EYED", "AT HOME"];
  for (const name of moods) {
    await prisma.mood.upsert({
      where: { slug: name.toLowerCase().replace(/ /g, "-") },
      update: {},
      create: { name, slug: name.toLowerCase().replace(/ /g, "-") },
    });
  }
  const moodQuiet = await prisma.mood.findFirstOrThrow({ where: { slug: "quiet" } });
  const moodFree = await prisma.mood.findFirstOrThrow({ where: { slug: "free" } });

  // ── Locations + destinations ─────────────────────────────────────────
  async function location(data: {
    name: string; country: string; code: string; region?: string;
    lat: number; lng: number; placeType: "CITY" | "REGION" | "NATURAL" | "TOWN";
    reason?: string | null; status?: DestinationStatus;
  }) {
    const id = `loc-${data.name.toLowerCase().replace(/[^a-z]/g, "")}`;
    await prisma.location.upsert({
      where: { id },
      update: {},
      create: {
        id, name: data.name, country: data.country, country_code: data.code,
        region: data.region ?? null, latitude: data.lat, longitude: data.lng,
        place_type: data.placeType,
      },
    });
    if (data.reason !== undefined) {
      await prisma.destination.upsert({
        where: { id: `dest-${data.name.toLowerCase().replace(/[^a-z]/g, "")}` },
        update: { reason: data.reason, status: data.status ?? DestinationStatus.DREAMING },
        create: {
          id: `dest-${data.name.toLowerCase().replace(/[^a-z]/g, "")}`,
          user_id: userId,
          status: data.status ?? DestinationStatus.DREAMING,
          reason: data.reason,
          location_id: id,
        },
      });
    }
    return id;
  }

  const kyoto = await location({
    name: "Kyoto", country: "Japan", code: "JP", region: "Kansai",
    lat: 35.0116, lng: 135.7681, placeType: "CITY",
    reason: null, status: DestinationStatus.BEEN,
  });
  const reykjavik = await location({
    name: "Reykjavík", country: "Iceland", code: "IS",
    lat: 64.1466, lng: -21.9426, placeType: "CITY",
    reason: "It felt wider than I expected.", status: DestinationStatus.BEEN,
  });
  const ladakh = await location({
    name: "Ladakh", country: "India", code: "IN", region: "Ladakh",
    lat: 34.1526, lng: 77.5771, placeType: "REGION",
    reason: "I don't know why, it just feels like somewhere I need to see.",
    status: DestinationStatus.DREAMING,
  });
  const patagonia = await location({
    name: "Patagonia", country: "Argentina", code: "AR",
    lat: -50.3416, lng: -72.3758, placeType: "REGION",
    reason: "To stand somewhere that makes me small again.", status: DestinationStatus.SOMEDAY,
  });
  const geiranger = await location({
    name: "Geiranger", country: "Norway", code: "NO", region: "Møre og Romsdal",
    lat: 62.1047, lng: 7.206, placeType: "REGION",
    reason: "Two friends, one small car. That's the entire plan.", status: DestinationStatus.PLANNING,
  });
  const manali = await location({
    name: "Manali", country: "India", code: "IN", region: "Himachal Pradesh",
    lat: 32.2396, lng: 77.1887, placeType: "TOWN", reason: undefined,
  });

  void owner;
  // ── People ───────────────────────────────────────────────────────────
  const ro = await prisma.person.upsert({
    where: { id: "person-ro" },
    update: {},
    create: {
      id: "person-ro", user_id: userId, name: "Ro", slug: "ro",
      notes: "Always on time, no matter what the train does.",
    },
  });
  const mei = await prisma.person.upsert({
    where: { id: "person-mei" },
    update: {},
    create: {
      id: "person-mei", user_id: userId, name: "Mei", slug: "mei",
      notes: "Shows up with food.",
    },
  });

  // ── Media helper (demo rows point at verified images; owner uploads
  //    go to Supabase Storage and land here with their own paths) ───────
  async function media(
    tripId: string | null,
    key: keyof typeof DEMO_IMAGES,
    opts: { caption?: string; alt?: string; alive?: boolean; favourite?: boolean; cover?: boolean } = {}
  ) {
    const url = DEMO_IMAGES[key];
    return prisma.media.upsert({
      where: { storage_path: `demo/${key}` },
      update: {},
      create: {
        user_id: userId,
        trip_id: tripId,
        storage_path: `demo/${key}`,
        public_url: url,
        media_type: "photo",
        mime_type: "image/jpeg",
        file_size: 0,
        width: 1600,
        height: 1067,
        caption: opts.caption ?? null,
        alt_text: opts.alt ?? null,
        is_alive: opts.alive ?? false,
        is_favourite: opts.favourite ?? false,
        is_cover: opts.cover ?? false,
      },
    });
  }

  // ── Trip 1 · Winter in Kyoto ──────────────────────────────────────────
  const kyotoTrip = await prisma.trip.upsert({
    where: { slug: "winter-in-kyoto-2025" },
    update: {},
    create: {
      id: "trip-kyoto",
      user_id: userId,
      title: "Winter in Kyoto",
      slug: "winter-in-kyoto-2025",
      location_id: kyoto,
      country: "Japan",
      region: "Kansai",
      start_date: new Date("2025-12-14"),
      end_date: new Date("2025-12-24"),
      date_precision: DatePrecision.EXACT,
      description:
        "Ten days at an unhurried pace. Mostly walking in circles around Gion, eating at the same noodle counter three times, and letting the rain decide the itinerary.",
      status: TripStatus.PUBLISHED,
      published_at: new Date("2025-12-30"),
    },
  });
  const k1 = await media("trip-kyoto", "kyotoTorii", { caption: "Fushimi Inari before the crowds.", favourite: true, cover: true });
  await media("trip-kyoto", "kyotoStreet", { caption: "The alley we kept walking down.", alive: true });
  await media("trip-kyoto", "trainRide", { caption: "Morning train to Uji." });
  await prisma.trip.update({ where: { id: kyotoTrip.id }, data: { cover_media_id: k1.id } });
  await prisma.memory.create({
    data: { id: "mem-kyoto", user_id: userId, trip_id: kyotoTrip.id, content: "Felt good." },
  });
  await prisma.postcard.create({
    data: {
      id: "card-kyoto", user_id: userId, trip_id: kyotoTrip.id, location_id: kyoto,
      message: "Come back.",
      date: new Date("2025-12-24"),
    },
  });

  // ── Trip 2 · Iceland — an entry with no words at all ─────────────────
  const icelandTrip = await prisma.trip.upsert({
    where: { slug: "iceland-low-season-2026" },
    update: {},
    create: {
      id: "trip-iceland",
      user_id: userId,
      title: "Iceland, low season",
      slug: "iceland-low-season-2026",
      location_id: reykjavik,
      country: "Iceland",
      region: "South Coast",
      start_date: new Date("2026-02-03"),
      end_date: new Date("2026-02-10"),
      date_precision: DatePrecision.EXACT,
      description: null, // a trip is allowed to be just photos and dates
      status: TripStatus.PUBLISHED,
      published_at: new Date("2026-02-16"),
    },
  });
  const i1 = await media("trip-iceland", "blackSand", { caption: "Reynisfjara. Stayed a little too near the water.", cover: true, alive: true });
  await media("trip-iceland", "icelandFalls", { caption: "Skógafoss from the side of the road." });
  await media("trip-iceland", "lastLight", { caption: "Guesthouse window. 4pm.", favourite: true });
  await prisma.postcard.create({
    data: {
      id: "card-iceland",
      user_id: userId,
      trip_id: icelandTrip.id,
      location_id: reykjavik,
      media_id: i1.id,
      message: "Remember this.",
      date: new Date("2026-02-10"),
    },
  });

  void kyoto; void ro; void mei; void i1; void k1;
// ── Trip 3 · Manali, off-season (approximate «MAY 2026» dates) ───────
  const manaliTrip = await prisma.trip.upsert({
    where: { slug: "manali-off-season" },
    update: {},
    create: {
      id: "trip-manali",
      user_id: userId,
      title: "Manali, off-season",
      slug: "manali-off-season",
      location_id: manali,
      country: "India",
      region: "Himachal Pradesh",
      start_date: new Date("2026-05-01"),
      end_date: null,
      date_precision: DatePrecision.MONTH, // renders as MAY 2026
      description:
        "Four days of mist and empty cafés. The passes were still closed, so Ladakh waited again.",
      status: TripStatus.PUBLISHED,
      published_at: new Date("2026-05-20"),
    },
  });
  const m1 = await media("trip-manali", "highlandRoad", { caption: "The road that stays closed until June.", cover: true });
  await media("trip-manali", "loneSummit", { caption: "Ro pretended not to shiver." });
  await media("trip-manali", "roadAhead", { caption: "Day two. Still no other cars.", alive: true });
  await prisma.trip.update({ where: { id: manaliTrip.id }, data: { cover_media_id: m1.id } });

  // ── Relations ────────────────────────────────────────────────────────
  await prisma.tripPerson.createMany({
    data: [
      { trip_id: kyotoTrip.id, person_id: mei.id },
      { trip_id: icelandTrip.id, person_id: ro.id },
      { trip_id: manaliTrip.id, person_id: ro.id },
      { trip_id: manaliTrip.id, person_id: mei.id },
    ],
    skipDuplicates: true,
  });

  const moodCurious = await prisma.mood.findFirstOrThrow({ where: { slug: "curious" } });
  const moodUnexpected = await prisma.mood.findFirstOrThrow({ where: { slug: "unexpected" } });
  const moodTired = await prisma.mood.findFirstOrThrow({ where: { slug: "tired" } });
  await prisma.tripMood.createMany({
    data: [
      { trip_id: kyotoTrip.id, mood_id: moodQuiet.id },
      { trip_id: kyotoTrip.id, mood_id: moodCurious.id },
      { trip_id: icelandTrip.id, mood_id: moodFree.id },
      { trip_id: icelandTrip.id, mood_id: moodUnexpected.id },
      { trip_id: manaliTrip.id, mood_id: moodTired.id },
    ],
    skipDuplicates: true,
  });

  // ── The single learning ──────────────────────────────────────────────
  await prisma.learning.create({
    data: {
      id: "learning-one",
      user_id: userId,
      category: "ABOUT_MYSELF",
      content: "I don't need to see everything.",
      trip_id: manaliTrip.id,
    },
  });

  // ── Why — the only honest answer ─────────────────────────────────────
  await prisma.whyTravel.create({
    data: {
      id: "why-2025",
      user_id: userId,
      version: 1,
      is_current: true,
      content:
        "I don't completely know why I travel. I know that the version of me standing still for too long starts to feel borrowed. And I suspect that's allowed to be the whole answer for now.",
    },
  });

  console.log("Seeded the archive: 3 trips, 5 destinations, 3 people, 2 postcards, 1 learning, 1 answer.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());