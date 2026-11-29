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

  it("holds no LLM provider keys, service_role keys or direct provider calls", () => {
    const forbidden =
      /GROQ_API_KEY|GEMINI_API_KEY|OPENROUTER_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|SERVICE_ROLE|service_role_key|api\.groq\.com|openrouter\.ai|generativelanguage\.googleapis|api\.openai\.com|api\.anthropic\.com/
    // Comments may name the rule ("never add a service_role key"); code may not.
    const code = (file: string) =>
      readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "")
    const offenders = files.filter((f) => forbidden.test(code(f))).map(rel)
    expect(offenders).toEqual([])
  })

  it("reads only public, non-secret environment variables", () => {
    const allowed = new Set(["NEXT_PUBLIC_DATA_SOURCE", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "NODE_ENV"])
    const used = new Set<string>()
    for (const file of files) {
      for (const match of readFileSync(file, "utf8").matchAll(/process\.env\.([A-Z0-9_]+)/g)) used.add(match[1])
    }
    expect([...used].filter((name) => !allowed.has(name))).toEqual([])
  })

  it("uses the Supabase client only inside the Supabase adapter", () => {
    const offenders = files
      .filter((f) => !rel(f).startsWith("services/supabase/") && rel(f) !== "lib/supabase.ts")
      .filter((f) => /from\s+["']@\/lib\/supabase["']|from\s+["']@supabase\//.test(readFileSync(f, "utf8")))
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
