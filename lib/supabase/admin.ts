import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

let cached: ReturnType<typeof createSupabaseClient> | null = null;

/**
 * Service-role Supabase client for things the anon key cannot do:
 * signing storage upload URLs, resolving token metadata.
 * NEVER import this into a client component.
 */
export function createAdmin() {
  if (cached) return cached;
  cached = createSupabaseClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}