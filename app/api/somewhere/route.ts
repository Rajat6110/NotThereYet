import { NextResponse } from "next/server";
import { getArchive, nextPlaces } from "@/lib/queries";
import { monthYear, yearOf } from "@/lib/dates";
import type { SomewhereItem } from "@/types";

export const dynamic = "force-dynamic";

/**
 * The Somewhere box: one random thing from the published archive. Reads the
 * in-memory snapshot (no database round-trip), weighting each kind by how
 * much of it there is, and never repeats the item passed as ?not=.
 */
export async function GET(request: Request) {
  const not = new URL(request.url).searchParams.get("not");
  const a = await getArchive();

  const pool: SomewhereItem[] = [
    ...a.trips.map((t): SomewhereItem => ({
      kind: "trip",
      id: t.id,
      title: t.title,
      slug: t.slug,
      place: `${t.place.name}, ${t.country}`,
      year: yearOf(t.start),
      image: t.cover?.url,
      line: t.description ?? undefined,
    })),
    ...a.trips.flatMap((t) =>
      t.media
        .filter((m) => m.kind === "photo")
        .map((m): SomewhereItem => ({
          kind: "photo",
          id: m.id,
          tripTitle: t.title,
          tripSlug: t.slug,
          image_url: m.url,
          caption: m.caption ?? undefined,
        }))
    ),
    ...a.postcards.map((c): SomewhereItem => ({
      kind: "postcard",
      id: c.id,
      message: c.message,
      place: c.place ? `${c.place.name}, ${c.place.country}` : undefined,
      date: monthYear(c.date),
      image_url: c.image ?? undefined,
    })),
    ...a.memories.map((m): SomewhereItem => ({
      kind: "memory",
      id: m.id,
      content: m.content,
      tripTitle: m.tripTitle ?? undefined,
      tripSlug: m.tripSlug ?? undefined,
    })),
    ...a.learnings.map((l): SomewhereItem => ({ kind: "learning", id: l.id, content: l.content, category: l.category })),
    ...nextPlaces(a).map((d): SomewhereItem => ({
      kind: "place",
      id: d.id,
      name: d.place.name,
      country: d.place.country,
      status: d.status,
      reason: d.reason ?? undefined,
    })),
  ];

  const choices = pool.length > 1 ? pool.filter((i) => i.id !== not) : pool;
  if (choices.length === 0) {
    return NextResponse.json({
      kind: "learning",
      id: "empty",
      content: "The box is empty for now. Things appear here once journeys are published.",
      category: "OTHER",
    } satisfies SomewhereItem);
  }
  const item = choices[Math.floor(Math.random() * choices.length)];
  return NextResponse.json(item, { headers: { "Cache-Control": "no-store" } });
}
