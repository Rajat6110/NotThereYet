import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { monthYear } from "@/lib/dates";
import type { SomewhereItem } from "@/types";

export const dynamic = "force-dynamic";

/**
 * The Somewhere drawer. Weighs the archive honestly — trips and photographs
 * are the most common things in it — then picks one real row at random.
 */
export async function GET() {
  const [tripCount, mediaCount, postcardCount, memoryCount, learningCount, placeCount] =
    await Promise.all([
      prisma.trip.count({ where: { status: "PUBLISHED" } }),
      prisma.media.count({ where: { media_type: "photo" } }),
      prisma.postcard.count(),
      prisma.memory.count(),
      prisma.learning.count(),
      prisma.destination.count(),
    ]);

  const buckets = [
    { weight: tripCount, pick: pickTrip },
    { weight: mediaCount, pick: pickPhoto },
    { weight: postcardCount, pick: pickPostcard },
    { weight: memoryCount, pick: pickMemory },
    { weight: learningCount, pick: pickLearning },
    { weight: placeCount, pick: pickPlace },
  ];
  const total = buckets.reduce((s, b) => s + b.weight, 0);
  if (total === 0) {
    return NextResponse.json(
      {
        kind: "place",
        id: "nowhere",
        name: "Nowhere yet",
        country: "",
        status: "DREAMING",
      } satisfies SomewhereItem,
      { status: 200 }
    );
  }

  let roll = Math.floor(Math.random() * total);
  let chosen = buckets[buckets.length - 1];
  for (const b of buckets) {
    if (roll < b.weight) {
      chosen = b;
      break;
    }
    roll -= b.weight;
  }

  try {
    const item = await chosen.pick();
    return NextResponse.json(item);
  } catch {
    return NextResponse.json(
      {
        kind: "learning",
        id: "empty",
        content: "Even the box can be empty sometimes. Try again.",
        category: "OTHER",
      } satisfies SomewhereItem,
      { status: 200 }
    );
  }
}

async function pickTrip(): Promise<SomewhereItem> {
  const trips = await prisma.trip.findMany({
    where: { status: "PUBLISHED" },
    include: { location: true, cover_media: true },
  });
  const t = trips[Math.floor(Math.random() * trips.length)];
  return {
    kind: "trip",
    id: t.id,
    title: t.title,
    slug: t.slug,
    place: `${t.location.name}, ${t.country}`,
    year: String(new Date(t.start_date).getFullYear()),
    image: t.cover_media?.public_url ?? undefined,
    line: t.description ?? undefined,
  };
}

async function pickPhoto(): Promise<SomewhereItem> {
  const photos = await prisma.media.findMany({
    where: { media_type: "photo" },
    include: { trip: { select: { title: true } } },
  });
  const p = photos[Math.floor(Math.random() * photos.length)];
  return {
    kind: "photo",
    id: p.id,
    tripTitle: p.trip?.title,
    image_url: p.public_url,
    thumb_url: p.thumb_url ?? undefined,
    caption: p.caption ?? undefined,
  };
}

async function pickPostcard(): Promise<SomewhereItem> {
  const cards = await prisma.postcard.findMany({ include: { location: true, media: true } });
  const c = cards[Math.floor(Math.random() * cards.length)];
  return {
    kind: "postcard",
    id: c.id,
    message: c.message,
    place: c.location ? `${c.location.name}, ${c.location.country}` : undefined,
    date: monthYear(c.date),
    image_url: c.media?.public_url ?? undefined,
  };
}

async function pickMemory(): Promise<SomewhereItem> {
  const memories = await prisma.memory.findMany({ include: { trip: { select: { title: true } } } });
  const m = memories[Math.floor(Math.random() * memories.length)];
  return { kind: "memory", id: m.id, content: m.content ?? "Felt good.", tripTitle: m.trip?.title };
}

async function pickLearning(): Promise<SomewhereItem> {
  const learnings = await prisma.learning.findMany();
  const l = learnings[Math.floor(Math.random() * learnings.length)];
  return { kind: "learning", id: l.id, content: l.content, category: l.category };
}

async function pickPlace(): Promise<SomewhereItem> {
  const places = await prisma.destination.findMany({ include: { location: true } });
  const p = places[Math.floor(Math.random() * places.length)];
  return {
    kind: "place",
    id: p.id,
    name: p.location.name,
    country: p.location.country,
    status: p.status,
    reason: p.reason ?? undefined,
  };
}