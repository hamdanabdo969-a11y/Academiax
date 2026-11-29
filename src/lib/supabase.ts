import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/db";

/**
 * The one Supabase client for the app.
 *
 * Only the project URL and the anon (publishable) key are read, and both are
 * public by design: every permission is enforced by Row Level Security in the
 * database. A service_role key must never be added here or anywhere else in
 * the front end -- it bypasses RLS and would be shipped to every browser.
 *
 * The client is created on first use rather than at import time, so mock mode
 * and the build both work with no Supabase variables set.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export class SupabaseConfigError extends Error {
  constructor() {
    super(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY " +
        "(see .env.example), or set NEXT_PUBLIC_DATA_SOURCE=mock."
    );
    this.name = "SupabaseConfigError";
  }
}

export const isSupabaseConfigured = Boolean(url && anonKey);

export type AppSupabaseClient = SupabaseClient<Database>;

let client: AppSupabaseClient | null = null;

export function getSupabase(): AppSupabaseClient {
  if (client) return client;
  if (!url || !anonKey) throw new SupabaseConfigError();

  client = createClient<Database>(url, anonKey, {
    auth: {
      // The session lives in localStorage and is refreshed in the background.
      persistSession: true,
      autoRefreshToken: true,
      // Lets email-confirmation and password-recovery links sign the user in.
      detectSessionInUrl: true,
    },
  });

  return client;
}
