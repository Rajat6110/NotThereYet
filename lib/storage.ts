import { createAdmin } from "@/lib/supabase/admin";
import { randomUUID } from "crypto";

const BUCKET = "media";

/**
 * Server-side media helpers. Only paths and metadata live in Postgres —
 * binaries live in the Supabase `media` bucket.
 */

/** Build a timestamped storage path under the owner's folder. */
export function buildStoragePath({
  userId,
  mimeType,
  tripId,
  prefix = "inbox",
}: {
  userId: string;
  mimeType: string;
  tripId?: string | null;
  prefix?: string;
}): string {
  const ext = mimeType.split("/")[1]?.replace("quicktime", "mov") ?? "bin";
  const safeExt = ext.replace(/[^a-z0-9]/gi, "");
  const folder = tripId ? `trips/${tripId}` : prefix;
  const year = new Date().getUTCFullYear();
  return `${userId}/${year}/${folder}/${randomUUID()}.${safeExt}`;
}

/** A short-lived signed URL for the browser to PUT the file body into. */
export async function createUploadUrl(path: string) {
  const supabase = createAdmin();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error(`Could not open an upload slot: ${error.message}`);
  return data.signedUrl;
}

/** Public (CDN) URL for a stored object. */
export function publicUrl(path: string): string {
  const supabase = createAdmin();
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Remove one object; throws if it cannot be removed so callers can surface it. */
export async function deleteObject(path: string): Promise<void> {
  if (!path) return;
  const supabase = createAdmin();
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw new Error(`Could not remove the file: ${error.message}`);
}