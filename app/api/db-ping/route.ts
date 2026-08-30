import pg from "pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

/**
 * TEMPORARY streaming diagnostics for the Workers DB connection.
 * Each probe flushes a line to the response as it completes, so a hung step
 * is visible from a single request. Remove after fixing.
 */
export async function GET() {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const step = (msg: string) => {
        try {
          controller.enqueue(enc.encode(msg + "\n"));
        } catch {}
      };

      try {
        const env = getCloudflareContext().env as {
          WORKER_DATABASE_URL?: string;
          HYPERDRIVE?: { connectionString?: string; host?: string };
          DATABASE_URL?: string;
        };
        step(`hasHyperdrive=${Boolean(env.HYPERDRIVE)}`);
        const cs =
          env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL ?? process.env.DATABASE_URL ?? "";
        step(`usedSource=${env.HYPERDRIVE?.connectionString ? "hyperdrive" : "secret/env"}`);

        const pool = new pg.Pool({
          connectionString: cs,
          max: 1,
          connectionTimeoutMillis: 8000,
        });

        step("step1 single query — start");
        const s1 = Date.now();
        const r1 = await pool.query("SELECT 1 AS one");
        step(`step1 done in ${Date.now() - s1}ms -> ${JSON.stringify(r1.rows)}`);

        step("step2 second sequential query — start");
        const s2 = Date.now();
        const r2 = await pool.query("SELECT 2 AS two");
        step(`step2 done in ${Date.now() - s2}ms -> ${JSON.stringify(r2.rows)}`);

        step("step3 real table query — start");
        const s3 = Date.now();
        const r3 = await pool.query('SELECT COUNT(*)::int AS n FROM "Destination"');
        step(`step3 done in ${Date.now() - s3}ms -> ${JSON.stringify(r3.rows)}`);

        step("step4 three concurrent queries — start");
        const s4 = Date.now();
        const conc = await Promise.allSettled([
          pool.query("SELECT 4 AS four"),
          pool.query("SELECT 5 AS five"),
          pool.query("SELECT 6 AS six"),
        ]);
        step(
          `step4 done in ${Date.now() - s4}ms -> ${conc
            .map((c) => (c.status === "fulfilled" ? "ok" : `REJECTED: ${String(c.reason).slice(0, 150)}`))
            .join(" | ")}`
        );

        step("step5 pool.end()");
        await pool.end();
        step("ALL RAW-PG DONE");

        // Prisma probes — isolate the WASM engine behaviour.
        const { prisma } = await import("@/lib/prisma");

        step("prisma1 single count — start");
        const p1 = Date.now();
        const c1 = await prisma.destination.count();
        step(`prisma1 done in ${Date.now() - p1}ms -> ${c1}`);

        step("prisma2 findMany with include (the /atlas query) — start");
        const p2 = Date.now();
        const d = await prisma.destination.findMany({
          orderBy: [{ status: "asc" }, { created_at: "asc" }],
          include: { location: true },
        });
        step(`prisma2 done in ${Date.now() - p2}ms -> ${d.length} destinations`);

        step("prisma3 two concurrent counts — start");
        const p3 = Date.now();
        const cc = await Promise.allSettled([
          prisma.trip.count(),
          prisma.person.count(),
        ]);
        step(
          `prisma3 done in ${Date.now() - p3}ms -> ${cc
            .map((c) => (c.status === "fulfilled" ? String(c.value) : `REJECTED: ${String(c.reason).slice(0, 150)}`))
            .join(" | ")}`
        );

        // The real pages wrap every query in unstable_cache — probe exactly that.
        const { unstable_cache } = await import("next/cache");
        step("prisma4 unstable_cache-wrapped count — start");
        const p4 = Date.now();
        try {
          const cached = unstable_cache(async () => prisma.destination.count(), ["ping-cached"], {
            tags: ["ping"],
            revalidate: 600,
          });
          const v = await cached();
          step(`prisma4 done in ${Date.now() - p4}ms -> ${v}`);
        } catch (e) {
          step(`prisma4 REJECTED: ${String((e as Error)?.stack ?? e).slice(0, 400)}`);
        }

        step("prisma5 second unstable_cache call (cache read path) — start");
        const p5 = Date.now();
        try {
          const cached = unstable_cache(async () => prisma.destination.count(), ["ping-cached"], {
            tags: ["ping"],
            revalidate: 600,
          });
          const v = await cached();
          step(`prisma5 done in ${Date.now() - p5}ms -> ${v}`);
        } catch (e) {
          step(`prisma5 REJECTED: ${String((e as Error)?.stack ?? e).slice(0, 400)}`);
        }
        // Raw TLS probe against the session pooler (the exact path lib/prisma
        // uses) — measures connect reliability without Prisma in the middle.
        if (env.WORKER_DATABASE_URL) {
          step("raw-tls 3 sequential connects to session pooler — start");
          const t0 = Date.now();
          const pool2 = new pg.Pool({
            connectionString: env.WORKER_DATABASE_URL,
            max: 1,
            connectionTimeoutMillis: 10000,
            ssl: { rejectUnauthorized: false },
          });
          const timings: string[] = [];
          for (let i = 0; i < 3; i++) {
            const t = Date.now();
            try {
              const r = await pool2.query(`SELECT ${i} AS attempt`);
              timings.push(`${i}:${Date.now() - t}ms=${r.rows[0].attempt}`);
            } catch (e) {
              timings.push(`${i}:FAILED ${String((e as Error).message).slice(0, 120)}`);
              break;
            }
          }
          step(`raw-tls done in ${Date.now() - t0}ms -> ${timings.join(", ")}`);
          await pool2.end();
        }
        step("ALL PRISMA DONE");
      } catch (e) {
        step(`ERROR: ${String((e as Error)?.stack ?? e).slice(0, 600)}`);
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}