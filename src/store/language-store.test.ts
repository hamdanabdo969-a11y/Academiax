import { describe, it, expect } from "vitest"
import { useLanguageStore } from "./language-store"

describe("Unit: store/language-store.ts", () => {
  it("defaults to en and switches language correctly", () => {
    expect(useLanguageStore.getState().language).toBe("en")
    useLanguageStore.getState().setLanguage("ar")
    expect(useLanguageStore.getState().language).toBe("ar")
    useLanguageStore.getState().setLanguage("en")
  })
})
