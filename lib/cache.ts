import { revalidateTag } from "next/cache";

/**
 * Tags used by the public query cache (lib/queries.ts). Any studio mutation
 * calls bumpArchive() so the public site reflects changes immediately while
 * still serving warm, database-free reads between edits.
 */
export const ARCHIVE_TAGS = [
  "archive:trips",
  "archive:destinations",
  "archive:people",
  "archive:media",
  "archive:memories",
  "archive:postcards",
  "archive:learnings",
  "archive:why",
] as const;

export function bumpArchive() {
  for (const tag of ARCHIVE_TAGS) {
    try {
      revalidateTag(tag);
    } catch {
      // revalidateTag is a no-op outside a request scope (e.g. seed scripts).
    }
  }
}