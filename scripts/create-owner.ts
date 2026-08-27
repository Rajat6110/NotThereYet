/**
 * NOT THERE YET. — Owner bootstrap
 *
 * The studio at /admin logs in through Supabase Auth, which means a fresh
 * project has no way in until an auth user exists. This script:
 *
 *   1. Creates (or finds) the owner in Supabase Auth.
 *   2. Syncs the archive's `User` row to that real auth UID.
 *   3. Re-points every seeded piece of content from the placeholder seed
 *      owner onto that UID, so RLS (`auth.uid() = user_id`) lets you edit it.
 *
 * Usage:
 *   npm run owner:create -- your@email.com "your-password"
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 * If the email already exists as an auth user, the archive is simply linked
 * to it — the password stays whatever it already is.
 */

import { readFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";

const FALLBACK_SEED_OWNER_ID = "00000000-0000-0000-0000-000000000001";

/** Minimal .env.local reader so this runs outside Next's loader. */
function loadEnvLocal(): Record<string, string> {
  const vars: Record<string, string> = {};
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*"?([^"]*)"?\s*$/);
      if (m && !(m[1] in process.env)) {
        vars[m[1]] = m[2];
        process.env[m[1]] = m[2];
      }
    }
  } catch {
    // No .env.local — rely on real environment variables.
  }
  return vars;
}

async function main() {
  loadEnvLocal();

  const email = process.argv[2] ?? process.env.SEED_OWNER_EMAIL ?? "";
  const password = process.argv[3] ?? "";

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  if (!email || !email.includes("@")) {
    console.error("Usage: npm run owner:create -- your@email.com \"your-password\"");
    process.exit(1);
  }
  if (!password || password.length < 6) {
    console.error("Give a password of at least 6 characters.");
    process.exit(1);
  }
  if (!url || !serviceKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local."
    );
    process.exit(1);
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1) Create the auth user — or recover its UID if it already exists.
  let userId: string;
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (created.error) {
    const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const existing = listed.data?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );
    if (!existing) {
      console.error(`Supabase said no: ${created.error.message}`);
      process.exit(1);
    }
    userId = existing.id;
    console.log(`Auth user already existed: ${userId}`);
  } else {
    userId = created.data.user.id;
    console.log(`Auth user created: ${userId}`);
  }

  // 2) + 3) Link the archive to this identity.
  const prisma = new PrismaClient();
  try {
    // An earlier seed may have created a `users` row for this email under a
    // different id (that's why upsert once failed on the unique email). Fold
    // any such rows into this account before upserting.
    const staleRows = await prisma.user.findMany({
      where: { email, id: { not: userId } },
      select: { id: true },
    });
    const fallbackOld = process.env.SEED_OWNER_ID ?? FALLBACK_SEED_OWNER_ID;
    const orphanIds = new Set<string>([...staleRows.map((r) => r.id)]);
    if (fallbackOld !== userId && !staleRows.some((r) => r.id === fallbackOld)) {
      const placeholder = await prisma.user.findFirst({
        where: { id: fallbackOld },
        select: { id: true },
      });
      if (placeholder) orphanIds.add(placeholder.id);
    }

    await prisma.user.upsert({
      where: { id: userId },
      update: { email },
      create: { id: userId, email },
    });

    let moved = 0;
    if (orphanIds.size > 0) {
      const ownedModels = [
        "destination",
        "person",
        "trip",
        "media",
        "memory",
        "postcard",
        "learning",
        "whyTravel",
        "mediaEvent",
      ] as const;

      for (const model of ownedModels) {
        const delegate = (
          prisma as unknown as Record<
            string,
            { updateMany: (args: unknown) => Promise<{ count: number }> }
          >
        )[model];
        const { count } = await delegate.updateMany({
          where: { user_id: { in: [...orphanIds] } },
          data: { user_id: userId },
        });
        moved += count;
      }

      // Every orphaned row is now fully re-pointed; remove the shells.
      await prisma.user.deleteMany({ where: { id: { in: [...orphanIds] } } });
    }

    console.log(
      `Owner ready: ${email}\nArchive re-pointed (${moved} rows) → sign in at /admin/login.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});