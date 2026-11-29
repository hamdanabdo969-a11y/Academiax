import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  cn,
  formatDate,
  formatDateTime,
  formatDuration,
  formatPercentage,
  formatNumber,
  mapLocale,
  slugify,
  generateId,
  generateAvatarUrl,
  truncate,
  getInitials,
  debounce,
} from "./utils"

describe("Unit: utils.ts", () => {
  describe("cn", () => {
    it("merges standard class names", () => {
      expect(cn("px-2", "py-1", "bg-red-500")).toBe("px-2 py-1 bg-red-500")
    })

    it("resolves conflicting Tailwind utility classes properly", () => {
      expect(cn("px-2 text-sm", "px-4 text-lg")).toBe("px-4 text-lg")
    })

    it("handles conditional classes and falsy values", () => {
      expect(cn("base", false && "hidden", null, undefined, 0 && "zero", "active")).toBe("base active")
    })
  })

  describe("formatDate", () => {
    it("formats a Date object to readable date string", () => {
      const date = new Date("2024-06-15T00:00:00Z")
      const formatted = formatDate(date, "en-US")
      expect(formatted).toContain("Jun")
      expect(formatted).toContain("2024")
    })

    it("formats a date string input", () => {
      const formatted = formatDate("2024-01-01", "en-US")
      expect(formatted).toContain("Jan")
      expect(formatted).toContain("2024")
    })
  })

  describe("formatDateTime", () => {
    it("formats a date and time together", () => {
      const date = new Date("2024-06-15T14:30:00Z")
      const formatted = formatDateTime(date, "en-US")
      expect(formatted).toContain("2024")
    })
  })

  describe("formatDuration", () => {
    it("formats minutes only when under an hour", () => {
      expect(formatDuration(45)).toBe("45m")
      expect(formatDuration(15)).toBe("15m")
    })

    it("formats exact hours when minutes remainder is 0", () => {
      expect(formatDuration(60)).toBe("1h")
      expect(formatDuration(120)).toBe("2h")
    })

    it("formats combined hours and minutes", () => {
      expect(formatDuration(90)).toBe("1h 30m")
      expect(formatDuration(145)).toBe("2h 25m")
    })
  })

  describe("formatPercentage", () => {
    it("formats percentage with default decimal of 1", () => {
      expect(formatPercentage(78.543)).toBe("78.5%")
      expect(formatPercentage(100)).toBe("100.0%")
    })

    it("formats percentage with custom decimal places", () => {
      expect(formatPercentage(78.543, 2)).toBe("78.54%")
      expect(formatPercentage(78.543, 0)).toBe("79%")
    })
  })

  describe("formatNumber", () => {
    it("formats numbers with locale separators", () => {
      expect(formatNumber(12500, "en-US")).toBe("12,500")
      expect(formatNumber(1000000, "en-US")).toBe("1,000,000")
    })
  })

  describe("mapLocale", () => {
    it("maps supported language codes to standard locale tags", () => {
      expect(mapLocale("en")).toBe("en-US")
      expect(mapLocale("ar")).toBe("ar-SA")
      expect(mapLocale("fr")).toBe("fr-FR")
      expect(mapLocale("de")).toBe("de-DE")
    })

    it("falls back to en-US for unknown languages", () => {
      expect(mapLocale("unknown")).toBe("en-US")
      expect(mapLocale("")).toBe("en-US")
    })
  })

  describe("slugify", () => {
    it("converts text to a URL-friendly slug", () => {
      expect(slugify("Introduction to Computer Science 101!")).toBe("introduction-to-computer-science-101")
      expect(slugify("Advanced & Modern Algorithms")).toBe("advanced-modern-algorithms")
      expect(slugify("  Multiple   Spaces   ")).toBe("multiple-spaces")
    })
  })

  describe("generateId", () => {
    it("generates a non-empty string ID", () => {
      const id1 = generateId()
      const id2 = generateId()
      expect(typeof id1).toBe("string")
      expect(id1.length).toBeGreaterThan(0)
      expect(id1).not.toBe(id2)
    })
  })

  describe("generateAvatarUrl", () => {
    it("generates avatar API URL with encoded user name", () => {
      const url = generateAvatarUrl("Jane Doe")
      expect(url).toContain("ui-avatars.com/api/?name=Jane%20Doe")
    })
  })

  describe("truncate", () => {
    it("truncates text exceeding length and appends ellipsis", () => {
      expect(truncate("This is a long sentence that should be trimmed.", 15)).toBe("This is a long ...")
    })

    it("returns original text if within length", () => {
      expect(truncate("Short text", 20)).toBe("Short text")
      expect(truncate("Exact length", 12)).toBe("Exact length")
    })
  })

  describe("getInitials", () => {
    it("extracts two initials from full name", () => {
      expect(getInitials("Alex Thompson")).toBe("AT")
      expect(getInitials("Sarah Johnson")).toBe("SJ")
    })

    it("handles single-word names", () => {
      expect(getInitials("Student")).toBe("S")
    })

    it("caps at 2 characters for long names", () => {
      expect(getInitials("John Robert Michael Smith")).toBe("JR")
    })
  })

  describe("debounce", () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it("debounces rapid consecutive calls and triggers only once after delay", () => {
      const callback = vi.fn()
      const debouncedFn = debounce(callback, 300)

      debouncedFn("a")
      debouncedFn("b")
      debouncedFn("c")

      expect(callback).not.toHaveBeenCalled()

      vi.advanceTimersByTime(299)
      expect(callback).not.toHaveBeenCalled()

      vi.advanceTimersByTime(1)
      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback).toHaveBeenCalledWith("c")
    })
  })
})
