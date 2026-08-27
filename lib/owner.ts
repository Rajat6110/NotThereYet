import { randomUUID } from "crypto";

/**
 * Identity helpers safe to use outside the Next.js runtime
 * (e.g. the Prisma seed script).
 */

/**
 * The stable owner identity used by the demo seed. In a single-owner
 * archive the seeded archive and the living one share one user.
 */
export function seedOwnerId() {
  return process.env.SEED_OWNER_ID || "00000000-0000-0000-0000-000000000001";
}

export function newId() {
  return randomUUID();
}