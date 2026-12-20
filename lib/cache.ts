import { revalidatePath } from "next/cache";
import { invalidateArchive } from "@/lib/queries";

/** Every public route that renders archive content. */
const PUBLIC_PATHS = [
  "/",
  "/atlas",
  "/atlas/been",
  "/atlas/next",
  "/memories",
  "/journey",
  "/alongside",
  "/postcards",
  "/why",
] as const;

/**
 * Called by every studio mutation. Drops the in-memory archive snapshot so
 * the next public request reads fresh rows, and asks Next to re-render the
 * public routes. (On Cloudflare each isolate keeps its own snapshot; other
 * isolates pick the change up within a minute.)
 */
export function bumpArchive() {
  invalidateArchive();
  for (const path of PUBLIC_PATHS) {
    try {
      revalidatePath(path);
    } catch {
      // Outside a request scope (e.g. seed scripts) this is a no-op.
    }
  }
  try {
    revalidatePath("/trips/[slug]", "page");
    revalidatePath("/alongside/[slug]", "page");
  } catch {
    // same as above
  }
}
