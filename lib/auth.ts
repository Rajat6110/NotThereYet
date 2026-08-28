import { randomUUID } from "crypto";
import { createAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Middleware-grade session helpers. The server component client
 * (`createClient`) is the only one that reads/writes cookies.
 */

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("You need to be signed in to do that.");
  return user;
}

/**
 * Resolve, and on-demand create, the owner record for the logged-in
 * Supabase user. Keeps `users` in sync with `auth.users`.
 */
export async function ensureOwnerRecord(userId: string, email?: string, name?: string) {
  const { prisma } = await import("@/lib/prisma");
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (existing) return existing;
  return prisma.user.create({
    data: {
      id: userId,
      email: email ?? "owner@example.com",
      name: name ?? null,
    },
  });
}

/**
 * The stable owner identity used by the demo seed. In a single-owner
 * archive the seeded archive and the living one share one user.
 */
export { seedOwnerId, newId } from "@/lib/owner";