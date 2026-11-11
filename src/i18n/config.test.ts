import { describe, it, expect } from "vitest"
import {
  LANGUAGES,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  RTL_LANGUAGES,
  getLanguageConfig,
  isRTL,
  isSupportedLanguage,
} from "./config"

describe("Unit: i18n/config.ts", () => {
  it("defines standard supported languages (en, ar, fr, de)", () => {
    expect(LANGUAGES).toHaveLength(4)
    const codes = LANGUAGES.map((l) => l.code)
    expect(codes).toEqual(["en", "ar", "fr", "de"])
  })

  it("sets DEFAULT_LANGUAGE to English ('en')", () => {
    expect(DEFAULT_LANGUAGE).toBe("en")
  })

  it("uses the correct storage key for persistent language store", () => {
    expect(LANGUAGE_STORAGE_KEY).toBe("examflow-language")
  })

  it("identifies RTL languages correctly", () => {
    expect(RTL_LANGUAGES).toEqual(["ar"])
    expect(isRTL("ar")).toBe(true)
    expect(isRTL("en")).toBe(false)
    expect(isRTL("fr")).toBe(false)
    expect(isRTL("de")).toBe(false)
  })

  it("retrieves language config by code and falls back to default on invalid code", () => {
    const arConfig = getLanguageConfig("ar")
    expect(arConfig.code).toBe("ar")
    expect(arConfig.dir).toBe("rtl")
    expect(arConfig.label).toBe("Arabic")

    const fallback = getLanguageConfig("invalid-lang")
    expect(fallback.code).toBe("en")
    expect(fallback.dir).toBe("ltr")
  })

  it("checks whether a language code is supported", () => {
    expect(isSupportedLanguage("en")).toBe(true)
    expect(isSupportedLanguage("ar")).toBe(true)
    expect(isSupportedLanguage("fr")).toBe(true)
    expect(isSupportedLanguage("de")).toBe(true)
    expect(isSupportedLanguage("es")).toBe(false)
    expect(isSupportedLanguage("")).toBe(false)
  })
})
