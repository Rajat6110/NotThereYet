"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { slugify } from "@/lib/slugify";
import { bumpArchive } from "@/lib/cache";
import type { DestinationStatus, LearningCategory } from "@prisma/client";

async function requireOwner() {
  const user = await getSessionUser();
  if (!user) throw new Error("You need to be signed in to do that.");
  return user;
}

function refresh() {
  bumpArchive();
  revalidatePath("/admin", "layout");
}

// ── Destinations (the Been / Next atlas) ─────────────────────────────

export async function upsertDestination(input: {
  id?: string | null;
  name: string;
  country: string;
  region?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: DestinationStatus;
  reason?: string | null;
}) {
  const user = await requireOwner();

  let location = await prisma.location.findFirst({
    where: { name: input.name.trim(), country: input.country.trim() },
  });
  if (
    location &&
    input.latitude != null &&
    input.longitude != null &&
    (location.latitude !== input.latitude || location.longitude !== input.longitude)
  ) {
    location = await prisma.location.update({
      where: { id: location.id },
      data: { latitude: input.latitude, longitude: input.longitude },
    });
  }
  if (!location) {
    location = await prisma.location.create({
      data: {
        name: input.name.trim(),
        country: input.country.trim(),
        region: input.region?.trim() || null,
        latitude: input.latitude ?? 0,
        longitude: input.longitude ?? 0,
        place_type: "REGION",
      },
    });
  }

  if (input.id) {
    await prisma.destination.update({
      where: { id: input.id },
      data: {
        location_id: location.id,
        status: input.status,
        reason: input.reason?.trim() || null,
      },
    });
  } else {
    await prisma.destination.create({
      data: {
        user_id: user.id,
        location_id: location.id,
        status: input.status,
        reason: input.reason?.trim() || null,
      },
    });
  }
  refresh();
  return { ok: true };
}

export async function deleteDestination(id: string) {
  await requireOwner();
  await prisma.destination.delete({ where: { id } });
  refresh();
  return { ok: true };
}

// ── People ───────────────────────────────────────────────────────────

export async function savePerson(input: { id?: string | null; name: string; photoUrl?: string | null; notes?: string | null }) {
  const user = await requireOwner();
  const name = input.name.trim();
  if (!name) throw new Error("Give them a name — even just a first one.");

  if (input.id) {
    const existing = await prisma.person.findUnique({ where: { id: input.id } });
    await prisma.person.update({
      where: { id: input.id },
      data: {
        name,
        slug: existing?.slug ?? slugify(name),
        photo_url: input.photoUrl?.trim() || null,
        notes: input.notes?.trim() || null,
      },
    });
    refresh(); // edits used to never reach the public site until the cache expired
    return { id: input.id };
  }

  let slug = slugify(name);
  if (await prisma.person.findUnique({ where: { slug } })) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;
  }
  const created = await prisma.person.create({
    data: {
      user_id: user.id,
      name,
      slug,
      photo_url: input.photoUrl?.trim() || null,
      notes: input.notes?.trim() || null,
    },
  });
  refresh();
  return { id: created.id };
}

export async function deletePerson(id: string) {
  await requireOwner();
  await prisma.tripPerson.deleteMany({ where: { person_id: id } });
  await prisma.person.delete({ where: { id } });
  refresh();
  return { ok: true };
}

// ── Postcards ────────────────────────────────────────────────────────

export async function savePostcard(input: {
  id?: string | null;
  message: string;
  date: string;
  tripId?: string | null;
  mediaId?: string | null;
}) {
  const user = await requireOwner();
  const message = input.message.trim();
  if (!message) throw new Error("Write the message first — even one line.");

  const data = {
    user_id: user.id,
    message,
    date: new Date(input.date || Date.now()),
    trip_id: input.tripId || null,
    media_id: input.mediaId || null,
  };

  if (input.id) {
    await prisma.postcard.update({ where: { id: input.id }, data });
  } else {
    await prisma.postcard.create({ data });
  }
  refresh();
  return { ok: true };
}

export async function deletePostcard(id: string) {
  await requireOwner();
  await prisma.postcard.delete({ where: { id } });
  refresh();
  return { ok: true };
}
// ── Learnings ────────────────────────────────────────────────────────

export async function saveLearning(input: {
  id?: string | null;
  content: string;
  category: LearningCategory;
  tripId?: string | null;
}) {
  const user = await requireOwner();
  const content = input.content.trim();
  if (!content) throw new Error("One sentence is all it takes.");

  const data = {
    user_id: user.id,
    content,
    category: input.category,
    trip_id: input.tripId || null,
  };
  if (input.id) {
    await prisma.learning.update({ where: { id: input.id }, data });
  } else {
    await prisma.learning.create({ data });
  }
  refresh();
  return { ok: true };
}

export async function deleteLearning(id: string) {
  await requireOwner();
  await prisma.learning.delete({ where: { id } });
  refresh();
  return { ok: true };
}

// ── Why ──────────────────────────────────────────────────────────────

export async function saveWhy(content: string) {
  const user = await requireOwner();
  const text = content.trim();
  if (!text) throw new Error("Even an honest 'I don't know' counts as an answer.");

  const previous = await prisma.whyTravel.findFirst({ where: { is_current: true } });
  if (previous && previous.content === text) return { ok: true };

  await prisma.$transaction(async (tx) => {
    if (previous) {
      await tx.whyTravel.update({ where: { id: previous.id }, data: { is_current: false } });
    }
    await tx.whyTravel.create({
      data: {
        user_id: user.id,
        content: text,
        version: (previous?.version ?? 0) + 1,
        is_current: true,
      },
    });
  });

  refresh();
  return { ok: true };
}
