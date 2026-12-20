"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { bumpArchive } from "@/lib/cache";
import { slugify } from "@/lib/slugify";
import { buildStoragePath, publicUrl, deleteObject } from "@/lib/storage";
import type { DatePrecision, TripStatus } from "@prisma/client";

async function requireOwner() {
  const user = await getSessionUser();
  if (!user) throw new Error("You need to be signed in to do that.");
  return user;
}

function refreshPublic() {
  bumpArchive();
}

/**
 * Find-or-create the place dictionary row. Not exported: everything in a
 * "use server" file that is exported becomes a publicly callable endpoint,
 * and this one must only run behind an owner check.
 */
async function resolveLocation(input: {
  name: string;
  country: string;
  region?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}) {
  const name = input.name.trim();
  const country = input.country.trim();
  const existing = await prisma.location.findFirst({ where: { name, country } });
  if (existing) {
    // A place first saved without coordinates gets them as soon as they're known,
    // so it can finally appear on the atlas.
    const hasCoords = input.latitude != null && input.longitude != null;
    if (hasCoords && existing.latitude === 0 && existing.longitude === 0) {
      return prisma.location.update({
        where: { id: existing.id },
        data: { latitude: input.latitude!, longitude: input.longitude! },
      });
    }
    return existing;
  }
  return prisma.location.create({
    data: {
      name,
      country,
      region: input.region?.trim() || null,
      latitude: input.latitude ?? 0,
      longitude: input.longitude ?? 0,
      place_type: "CITY",
    },
  });
}

export type TripDraftInput = {
  title: string;
  locationName: string;
  country: string;
  region?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  startDate: string; // ISO
  endDate?: string | null;
  datePrecision: "EXACT" | "MONTH";
  description?: string | null;
};

export async function createTripDraft(input: TripDraftInput) {
  const user = await requireOwner();
  const location = await resolveLocation({
    name: input.locationName,
    country: input.country,
    region: input.region ?? null,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
  });

  let slug = slugify(`${input.title}-${input.startDate.slice(0, 4)}`);
  const clash = await prisma.trip.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const trip = await prisma.trip.create({
    data: {
      user_id: user.id,
      title: input.title.trim(),
      slug,
      location_id: location.id,
      country: location.country,
      region: location.region,
      start_date: new Date(input.startDate),
      end_date: input.endDate ? new Date(input.endDate) : null,
      date_precision: input.datePrecision as DatePrecision,
      description: input.description?.trim() || null,
      status: "DRAFT",
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/trips");
  return { id: trip.id, slug: trip.slug };
}

export async function updateTrip(
  tripId: string,
  patch: Partial<{
    title: string;
    startDate: string;
    endDate: string | null;
    datePrecision: "EXACT" | "MONTH";
    description: string | null;
    status: "DRAFT" | "PUBLISHED";
    locationName: string;
    country: string;
    region: string | null;
    latitude: number | null;
    longitude: number | null;
  }>
) {
  const user = await requireOwner();
  await assertOwnsTrip(user.id, tripId);

  const data: Record<string, unknown> = {};
  if (patch.title !== undefined) data.title = patch.title.trim();
  if (patch.description !== undefined) data.description = patch.description?.trim() || null;
  if (patch.startDate !== undefined) data.start_date = new Date(patch.startDate);
  if (patch.endDate !== undefined) data.end_date = patch.endDate ? new Date(patch.endDate) : null;
  if (patch.datePrecision !== undefined) data.date_precision = patch.datePrecision as DatePrecision;

  if (patch.status === "PUBLISHED") {
    data.status = "PUBLISHED" as TripStatus;
    data.published_at = new Date();
  }
  if (patch.status === "DRAFT") {
    data.status = "DRAFT" as TripStatus;
    data.published_at = null;
  }

  if (patch.locationName !== undefined && patch.country !== undefined) {
    const location = await resolveLocation({
      name: patch.locationName,
      country: patch.country,
      region: patch.region ?? null,
      latitude: patch.latitude ?? null,
      longitude: patch.longitude ?? null,
    });
    data.location_id = location.id;
    data.country = location.country;
    data.region = location.region;
  }

  const trip = await prisma.trip.update({ where: { id: tripId }, data });

  // A published trip also marks its destination as BEEN.
  if (trip.status === "PUBLISHED") {
    const destination = await prisma.destination.findFirst({ where: { location_id: trip.location_id } });
    if (!destination) {
      await prisma.destination.create({
        data: { user_id: user.id, location_id: trip.location_id, status: "BEEN" },
      });
    } else if (destination.status !== "BEEN") {
      await prisma.destination.update({ where: { id: destination.id }, data: { status: "BEEN" } });
    }
  }

  refreshPublic();
  revalidatePath(`/admin/trips/${tripId}`);
  revalidatePath(`/trips/${trip.slug}`);
  return { ok: true };
}

async function assertOwnsTrip(userId: string, tripId: string) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId }, select: { user_id: true } });
  if (!trip || trip.user_id !== userId) throw new Error("That journey doesn't belong to you.");
}

export async function deleteTrip(tripId: string) {
  const user = await requireOwner();
  await assertOwnsTrip(user.id, tripId);

  // Safe deletion — no orphaned storage files, and no media rows left
  // pointing at files that no longer exist (they used to fall back into the
  // inbox as broken images, because the FK only nulls trip_id).
  const media = await prisma.media.findMany({ where: { trip_id: tripId }, select: { id: true, storage_path: true } });
  await Promise.allSettled(
    media.filter((m) => !m.storage_path.startsWith("demo/")).map((m) => deleteObject(m.storage_path))
  );
  await prisma.trip.update({ where: { id: tripId }, data: { cover_media_id: null } });
  await prisma.media.deleteMany({ where: { id: { in: media.map((m) => m.id) } } });
  await prisma.trip.delete({ where: { id: tripId } });

  refreshPublic();
  revalidatePath("/admin");
  revalidatePath("/admin/trips");
  return { ok: true };
}
// ── Media ────────────────────────────────────────────────────────────
// The pipeline: server opens a signed upload slot → browser PUTs the bytes
// with progress → server records the row. Binaries never touch Postgres.

export async function openUploadSlot(input: { tripId?: string | null; mimeType: string }) {
  const user = await requireOwner();
  if (input.tripId) await assertOwnsTrip(user.id, input.tripId);
  const path = buildStoragePath({ userId: user.id, mimeType: input.mimeType, tripId: input.tripId ?? null });
  const supabaseAdmin = await import("@/lib/supabase/admin").then((m) => m.createAdmin());
  const { data, error } = await supabaseAdmin.storage.from("media").createSignedUploadUrl(path);
  if (error || !data?.signedUrl) throw new Error("Could not open an upload slot. Try again.");
  return { signedUrl: data.signedUrl, path };
}

export type CommitMediaInput = {
  path: string;
  mimeType: string;
  mediaType: "photo" | "video";
  fileSize: number;
  width?: number | null;
  height?: number | null;
  durationSec?: number | null;
  takenAt?: string | null;
  caption?: string | null;
  altText?: string | null;
  tripId?: string | null;
};

export async function commitMedia(input: CommitMediaInput) {
  const user = await requireOwner();
  if (input.tripId) await assertOwnsTrip(user.id, input.tripId);
  // Only files uploaded into this owner's own folder can be recorded.
  if (!input.path.startsWith(`${user.id}/`) || input.path.includes("..")) {
    throw new Error("That upload doesn't belong to this account.");
  }

  const media = await prisma.media.create({
    data: {
      user_id: user.id,
      trip_id: input.tripId || null,
      storage_path: input.path,
      public_url: publicUrl(input.path),
      media_type: input.mediaType,
      mime_type: input.mimeType,
      file_size: input.fileSize,
      width: input.width ?? null,
      height: input.height ?? null,
      duration_sec: input.durationSec ?? null,
      taken_at: input.takenAt ? new Date(input.takenAt) : null,
      caption: input.caption ?? null,
      alt_text: input.altText ?? null,
    },
  });
  await prisma.mediaEvent.create({
    data: { user_id: user.id, media_id: media.id, event: "UPLOADED" },
  });
  revalidatePath("/admin/inbox");
  revalidatePath("/admin");
  if (input.tripId) revalidatePath(`/admin/trips/${input.tripId}`);
  refreshPublic();
  return { id: media.id, url: media.public_url };
}

export async function updateMedia(
  mediaId: string,
  patch: Partial<{ caption: string | null; altText: string | null; isAlive: boolean; isFavourite: boolean; isCover: boolean; tripId: string | null }>
) {
  const user = await requireOwner();
  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media || media.user_id !== user.id) throw new Error("That item doesn't belong to you.");

  const data: Record<string, unknown> = {};
  if (patch.caption !== undefined) data.caption = patch.caption?.trim() || null;
  if (patch.altText !== undefined) data.alt_text = patch.altText?.trim() || null;
  if (patch.isAlive !== undefined) data.is_alive = patch.isAlive;
  if (patch.isFavourite !== undefined) data.is_favourite = patch.isFavourite;
  if (patch.tripId !== undefined && patch.tripId !== media.trip_id) {
    data.trip_id = patch.tripId || null;
    if (patch.tripId) await assertOwnsTrip(user.id, patch.tripId);
    await prisma.mediaEvent.create({
      data: { user_id: user.id, media_id: mediaId, event: patch.tripId ? "ASSIGNED_TO_TRIP" : "RETURNED_TO_INBOX" },
    });
  }
  const coverTripId = patch.tripId ?? media.trip_id;
  if (patch.isCover !== undefined && coverTripId) {
    // Only one cover per trip.
    await prisma.media.updateMany({ where: { trip_id: coverTripId }, data: { is_cover: false } });
    data.is_cover = patch.isCover;
    await prisma.trip.update({
      where: { id: coverTripId },
      data: { cover_media_id: patch.isCover ? mediaId : null },
    });
  }

  await prisma.media.update({ where: { id: mediaId }, data });
  if (media.trip_id) revalidatePath(`/admin/trips/${media.trip_id}`);
  revalidatePath("/admin/inbox");
  refreshPublic();
  revalidatePath("/memories");
  return { ok: true };
}

export async function deleteMedia(mediaId: string) {
  const user = await requireOwner();
  const media = await prisma.media.findUnique({ where: { id: mediaId }, include: { coveredTrip: true } });
  if (!media || media.user_id !== user.id) throw new Error("That item doesn't belong to you.");

  try {
    await deleteObject(media.storage_path);
  } catch {
    // Storage may already be clean; the row still goes.
  }
  await prisma.media.delete({ where: { id: mediaId } });

  if (media.coveredTrip && media.coveredTrip.cover_media_id === mediaId) {
    await prisma.trip.update({ where: { id: media.coveredTrip.id }, data: { cover_media_id: null } });
  }
  await prisma.mediaEvent.create({ data: { user_id: user.id, media_id: mediaId, event: "DELETED" } });

  if (media.trip_id) revalidatePath(`/admin/trips/${media.trip_id}`);
  revalidatePath("/admin/inbox");
  refreshPublic();
  return { ok: true };
}

export async function setTripMoods(tripId: string, moodNames: string[]) {
  const user = await requireOwner();
  await assertOwnsTrip(user.id, tripId);

  const slugs = moodNames.map((n) => n.toLowerCase().replace(/ /g, "-"));
  const moods = await prisma.mood.findMany({ where: { slug: { in: slugs } } });
  await prisma.tripMood.deleteMany({ where: { trip_id: tripId } });
  if (moods.length > 0) {
    await prisma.tripMood.createMany({
      data: moods.map((m) => ({ trip_id: tripId, mood_id: m.id })),
      skipDuplicates: true,
    });
  }
  revalidatePath(`/admin/trips/${tripId}`);
  refreshPublic();
  return { ok: true };
}

export async function setTripPeople(tripId: string, personIds: string[]) {
  const user = await requireOwner();
  await assertOwnsTrip(user.id, tripId);

  await prisma.tripPerson.deleteMany({ where: { trip_id: tripId } });
  if (personIds.length > 0) {
    await prisma.tripPerson.createMany({
      data: personIds.map((id) => ({ trip_id: tripId, person_id: id })),
      skipDuplicates: true,
    });
  }
  revalidatePath(`/admin/trips/${tripId}`);
  refreshPublic();
  return { ok: true };
}