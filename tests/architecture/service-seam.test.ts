import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"

const SRC = join(__dirname, "..", "..", "src")

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [full] : []
  })
}

const rel = (file: string) => relative(SRC, file).split(sep).join("/")

/**
 * Guards the service seam: only the mock adapter may touch mock data, and only
 * `src/services` may know which adapter is in use.
 */
describe("Architecture: service seam", () => {
  const files = sourceFiles(SRC)

  it("imports mock data only from the mock adapter", () => {
    const offenders = files
      .filter((f) => !rel(f).startsWith("mocks/") && !rel(f).startsWith("services/mock"))
      .filter((f) => /from\s+["']@\/mocks\//.test(readFileSync(f, "utf8")) || /import\(\s*["']@\/mocks\//.test(readFileSync(f, "utf8")))
      .map(rel)
    expect(offenders).toEqual([])
  })

  it("imports an adapter directly only inside src/services", () => {
    const offenders = files
      .filter((f) => !rel(f).startsWith("services/"))
      .filter((f) => /from\s+["']@\/services\/(mock|supabase)/.test(readFileSync(f, "utf8")))
      .map(rel)
    expect(offenders).toEqual([])
  })

  it("creates the Supabase client only in src/lib/supabase.ts", () => {
    const offenders = files
      .filter((f) => rel(f) !== "lib/supabase.ts")
      .filter((f) => /createClient\s*[<(]/.test(readFileSync(f, "utf8")))
      .map(rel)
    expect(offenders).toEqual([])
  })
})
