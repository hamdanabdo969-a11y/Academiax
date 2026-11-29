/**
 * Build-time configuration. Next.js inlines `NEXT_PUBLIC_*` variables into the
 * browser bundle, so nothing read here may ever be a secret.
 */
export type DataSource = "mock" | "supabase";

/** Anything other than the literal "supabase" falls back to mock data. */
export const DATA_SOURCE: DataSource =
  process.env.NEXT_PUBLIC_DATA_SOURCE === "supabase" ? "supabase" : "mock";

export const isMockMode = DATA_SOURCE === "mock";
