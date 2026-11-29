import { describe, expect, it } from "vitest"
import { DATE_FIELDS, MappingError, requireDate, reviveDates, serializeDates, toDate, toTimestamp } from "./mappers"

describe("Unit: services/mappers.ts", () => {
  describe("toDate", () => {
    it("parses Supabase timestamptz strings", () => {
      expect(toDate("2026-11-11T09:30:00+00:00")?.toISOString()).toBe("2026-11-11T09:30:00.000Z")
      expect(toDate("2026-11-11T09:30:00.123456+02:00")?.toISOString()).toBe("2026-11-11T07:30:00.123Z")
    })

    it("accepts Date and epoch milliseconds, copying the Date", () => {
      const original = new Date("2026-01-01T00:00:00Z")
      const copy = toDate(original)
      expect(copy).toEqual(original)
      expect(copy).not.toBe(original)
      expect(toDate(original.getTime())).toEqual(original)
    })

    it("returns undefined for empty or unparseable input", () => {
      for (const value of [null, undefined, "", "not a date"]) {
        expect(toDate(value)).toBeUndefined()
      }
    })
  })

  describe("requireDate", () => {
    it("returns the date when present", () => {
      expect(requireDate("2026-11-11T09:30:00Z", "started_at")).toBeInstanceOf(Date)
    })

    it("names the field when the value is missing", () => {
      expect(() => requireDate(null, "deadline_at")).toThrow(MappingError)
      expect(() => requireDate(null, "deadline_at")).toThrow(/deadline_at/)
    })
  })

  describe("toTimestamp", () => {
    it("round-trips with toDate", () => {
      const iso = "2026-11-11T09:30:00.000Z"
      expect(toTimestamp(toDate(iso))).toBe(iso)
      expect(toTimestamp(undefined)).toBeUndefined()
    })
  })

  describe("reviveDates", () => {
    it("converts only the named fields and leaves the rest untouched", () => {
      const row = { id: "u-1", name: "2024-01-01", createdAt: "2024-01-01T00:00:00Z", lastLogin: null as string | null }
      const user = reviveDates(row, ["createdAt", "lastLogin"])

      expect(user.createdAt).toBeInstanceOf(Date)
      expect(user.lastLogin).toBeUndefined()
      expect(user.name).toBe("2024-01-01")
      expect(row.createdAt).toBe("2024-01-01T00:00:00Z")
    })

    it("makes the audit's crashing call pattern safe", () => {
      // What a page does: user.createdAt.toLocaleDateString(). With a raw JSON
      // row that throws; after the mapper it does not.
      const fromJson = JSON.parse(JSON.stringify({ createdAt: new Date("2024-06-15T00:00:00Z"), updatedAt: new Date() }))
      expect(typeof fromJson.createdAt).toBe("string")

      const revived = reviveDates(fromJson as { createdAt: string; updatedAt: string }, ["createdAt", "updatedAt"])
      expect(() => revived.createdAt.toLocaleDateString()).not.toThrow()
    })

    it("lists timestamp fields for every entity that has them", () => {
      expect(DATE_FIELDS.user).toContain("lastLogin")
      expect(DATE_FIELDS.submission).toContain("submittedAt")
    })
  })

  describe("serializeDates", () => {
    it("converts nested Dates to ISO strings", () => {
      const body = { title: "Quiz", startDate: new Date("2026-11-11T09:30:00Z"), nested: [{ at: new Date(0) }] }
      expect(serializeDates(body)).toEqual({
        title: "Quiz",
        startDate: "2026-11-11T09:30:00.000Z",
        nested: [{ at: "1970-01-01T00:00:00.000Z" }],
      })
    })
  })
})
