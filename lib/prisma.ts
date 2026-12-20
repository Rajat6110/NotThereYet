import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { withAccelerate } from "@prisma/extension-accelerate";

type PrismaClientLike = import("@prisma/client").PrismaClient;

/**
 * Node (local dev, `next start`, scripts) uses the standard generated client
 * with its native engine — fast and fully supported. On Cloudflare Workers:
 *   · with Accelerate configured (ACCELERATE_URL) → the edge client, pure
 *     HTTPS via fetch, no sockets at all;
 *   · otherwise → the WASM entrypoint, whose engine runs as WebAssembly
 *     (the native engine cannot load there, and its binary loader calls
 *     eval(), which workerd forbids).
 */
type ClientCtor = new (options: {
  adapter?: PrismaPg;
  datasources?: { db: { url: string } };
  log?: ("warn" | "error")[];
}) => PrismaClientLike;

function loadPrismaClientCtor(kind: "wasm" | "node" | "edge"): ClientCtor {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  if (kind === "wasm") return (require("@prisma/client/wasm") as typeof import("@prisma/client/wasm")).PrismaClient as ClientCtor;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  if (kind === "edge") return (require("@prisma/client/edge") as typeof import("@prisma/client/edge")).PrismaClient as ClientCtor;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require("@prisma/client") as typeof import("@prisma/client")).PrismaClient as ClientCtor;
}

/**
 * Prisma on Node AND on Cloudflare Workers.
 *
 * The stock PrismaClient loads a Rust query-engine binary at runtime — the
 * Workers runtime cannot load native engines, which is why every
 * database-backed page crashed on the deployed Worker. The pg driver adapter
 * replaces that engine with pure JavaScript, so the same client runs in Node
 * (local dev, scripts) and inside the Worker.
 *
 * The client is created lazily through a proxy: importing this module must
 * never touch the Worker context (the build imports it too), but the first
 * query at request time resolves the connection string — preferring the
 * Hyperdrive binding on Workers, falling back to DATABASE_URL in Node.
 */
export function isWorkers() {
  const ua = (globalThis as { navigator?: { userAgent?: string } }).navigator?.userAgent;
  return ua === "Cloudflare-Workers";
}

/**
 * On Workers, the request's ExecutionContext — a stable key for "this
 * request". Sockets opened while serving one request cannot be used by
 * another (workerd cancels or hangs them), which is what made the old
 * process-wide pool time out so often.
 */
export function requestScope(): object | null {
  if (!isWorkers()) return null;
  try {
    return (getCloudflareContext().ctx as object) ?? null;
  } catch {
    return null;
  }
}

function createPrismaClient(): PrismaClientLike {
  const onWorkers = isWorkers();

  if (onWorkers) {
    try {
      const env = getCloudflareContext().env as {
        ACCELERATE_URL?: string;
        WORKER_DATABASE_URL?: string;
        HYPERDRIVE?: { connectionString?: string };
        DATABASE_URL?: string;
      };

      // Preferred path on Workers: Prisma Accelerate — every query travels as
      // plain HTTPS via fetch, no TCP sockets anywhere, immune to the connect
      // hangs/terminations of direct Worker → Supabase connections.
      if (env.ACCELERATE_URL) {
        const client = new (loadPrismaClientCtor("edge"))({
          datasources: { db: { url: env.ACCELERATE_URL } },
        });
        return client.$extends(withAccelerate()) as unknown as PrismaClientLike;
      }

      // Fallback: pg driver adapter over the Hyperdrive binding.
      const cs =
        env.HYPERDRIVE?.connectionString ??
        env.WORKER_DATABASE_URL ??
        env.DATABASE_URL;
      if (cs) return buildClient(cs, "wasm");
    } catch {
      // No Worker context available — fall through to the Node path.
    }
  }

  const cs = process.env.DATABASE_URL;
  if (!cs) {
    throw new Error(
      "Prisma: no connection string. Set DATABASE_URL (Node) or ACCELERATE_URL (Workers)."
    );
  }
  return buildClient(cs, "node");
}

function buildClient(connectionString: string, kind: "wasm" | "node"): PrismaClientLike {
  // adapter-pg@5.x takes a pg.Pool instance (the config-object API is v6+).
  // max: 1 + short idle timeout: release connections quickly so the shared
  // Supabase pooler never saturates; retries (below) paper over the
  // intermittent connect failures of outbound TCP from Workers.
  // Supavisor terminates non-TLS clients, so any *.pooler.supabase.com host
  // must connect with TLS (SNI + cert via the pooler; verification relaxed
  // because the pooler presents the Supabase project certificate).
  const poolerTls = /pooler\.supabase\.com/.test(connectionString);
  const pool = new pg.Pool({
    connectionString,
    // On Workers the pool lives for one request and Hyperdrive does the real
    // pooling, so a few parallel connections are fine; on Node, stay at 1
    // to be gentle with the shared Supabase pooler.
    max: kind === "wasm" ? 4 : 1,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 15000,
    ...(poolerTls ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  return new (loadPrismaClientCtor(kind))({
    adapter: new PrismaPg(pool),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

/**
 * Outbound TCP from a Worker to Postgres fails transiently (connect timeouts,
 * dropped sockets) far more often than from Node. Every call that reaches the
 * database through this facade is retried with a short backoff, which turns a
 * ~50% per-connect failure into a rare hard error.
 */
const RETRYABLE = /timeout exceeded when trying to connect|Connection terminated|ECONNRESET|socket hang up|fetch failed|P6004|P6008|Connection pool timed out/i;

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      const message = String((e as Error)?.message ?? e);
      if (!RETRYABLE.test(message) || attempt === attempts - 1) throw e;
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
  }
  throw lastError;
}

const globalForPrisma = globalThis as unknown as {
  __notThereYetPrisma?: PrismaClientLike;
};

const perRequestClients = new WeakMap<object, PrismaClientLike>();

function getClient(): PrismaClientLike {
  const scope = requestScope();
  if (scope) {
    // Workers: one client (and pool) per request — never shared.
    let client = perRequestClients.get(scope);
    if (!client) {
      client = createPrismaClient();
      perRequestClients.set(scope, client);
    }
    return client;
  }
  globalForPrisma.__notThereYetPrisma ??= createPrismaClient();
  return globalForPrisma.__notThereYetPrisma;
}

/** Wrapped delegates (prisma.trip, prisma.$queryRaw, …), cached per client. */
const wrappedDelegates = new WeakMap<object, object>();

function wrapDelegate(delegate: object): object {
  let wrapped = wrappedDelegates.get(delegate);
  if (!wrapped) {
    wrapped = new Proxy(delegate, {
      get(target, prop) {
        const value = Reflect.get(target, prop, target);
        if (typeof value === "function") {
          return (...args: unknown[]) =>
            withRetry((): Promise<unknown> => (value as (...a: unknown[]) => Promise<unknown>).apply(target, args));
        }
        return value;
      },
    });
    wrappedDelegates.set(delegate, wrapped);
  }
  return wrapped;
}

export const prisma: PrismaClientLike = new Proxy({} as PrismaClientLike, {
  get(_target, prop) {
    const client = getClient() as unknown as Record<string | symbol, unknown>;
    const value = client[prop];
    if (typeof value === "function") {
      return (...args: unknown[]) =>
        withRetry((): Promise<unknown> => (value as (...a: unknown[]) => Promise<unknown>).apply(client, args));
    }
    if (value !== null && typeof value === "object") {
      return wrapDelegate(value as object);
    }
    return value;
  },
  has(_target, prop) {
    return prop in (getClient() as unknown as object);
  },
  getPrototypeOf() {
    return Reflect.getPrototypeOf(getClient());
  },
});