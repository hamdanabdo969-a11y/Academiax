import { afterEach, describe, expect, it, vi } from "vitest"

describe("Unit: lib/supabase.ts", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("throws a clear configuration error when the variables are missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "")
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
    vi.resetModules()
    const { getSupabase, isSupabaseConfigured, SupabaseConfigError } = await import("./supabase")

    expect(isSupabaseConfigured).toBe(false)
    expect(() => getSupabase()).toThrow(SupabaseConfigError)
  })

  it("creates one client and reuses it", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co")
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key-for-tests")
    vi.resetModules()
    const { getSupabase, isSupabaseConfigured } = await import("./supabase")

    expect(isSupabaseConfigured).toBe(true)
    expect(getSupabase()).toBe(getSupabase())
  })

  it("defaults to mock data unless NEXT_PUBLIC_DATA_SOURCE is exactly 'supabase'", async () => {
    vi.stubEnv("NEXT_PUBLIC_DATA_SOURCE", "")
    vi.resetModules()
    expect((await import("./config")).DATA_SOURCE).toBe("mock")

    vi.stubEnv("NEXT_PUBLIC_DATA_SOURCE", "supabase")
    vi.resetModules()
    expect((await import("./config")).DATA_SOURCE).toBe("supabase")
  })
})
