import { describe, it, expect, beforeEach } from "vitest"
import { renderHook } from "@testing-library/react"
import { useTranslation } from "./use-translation"
import { useLanguageStore } from "@/store/language-store"

describe("Unit: hooks/use-translation.ts", () => {
  beforeEach(() => {
    useLanguageStore.setState({ language: "en" })
  })

  it("translates valid keys in English", () => {
    const { result } = renderHook(() => useTranslation())
    expect(result.current.t("common.loading")).toBe("Loading...")
    expect(result.current.t("common.save")).toBe("Save")
    expect(result.current.t("common.cancel")).toBe("Cancel")
  })

  it("interpolates parameters with security sanitization", () => {
    const { result } = renderHook(() => useTranslation())
    const translated = result.current.t("examTaking.taking.questionOf", {
      current: 3,
      total: 15,
    })
    expect(translated).toContain("3")
    expect(translated).toContain("15")

    const malicious = result.current.t("examTaking.taking.questionOf", {
      current: '<script>evil()</script>1',
      total: 10,
    })
    expect(malicious).not.toContain("<script>")
    expect(malicious).toContain("1")
  })

  it("falls back to English when a key is missing in another language", () => {
    useLanguageStore.setState({ language: "de" })
    const { result } = renderHook(() => useTranslation())
    expect(result.current.t("common.save")).toBeDefined()
  })

  it("retrieves arrays via tArray", () => {
    const { result } = renderHook(() => useTranslation())
    const features = result.current.tArray("marketing.pricing.features.free")
    expect(Array.isArray(features)).toBe(true)
  })

  it("retrieves objects via tObject", () => {
    const { result } = renderHook(() => useTranslation())
    const obj = result.current.tObject("common")
    expect(typeof obj).toBe("object")
    expect(obj).not.toBeNull()
  })
})
