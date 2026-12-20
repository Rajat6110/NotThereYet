"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureOwnerRecord } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/env";

export type AuthState = { error: string | null };

export async function signIn(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Enter both an email and a password." };
  }

  if (!hasSupabaseConfig()) {
    return { error: "Sign-in isn't set up yet. Add the Supabase URL and anon key to the environment." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { error: "That email and password didn't match. Try again." };
  }

  // Keep the archive's `users` row in step with the auth user.
  try {
    await ensureOwnerRecord(data.user.id, data.user.email ?? undefined, undefined);
  } catch {
    // Non-fatal — the owner can still use the studio.
  }

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}