import { describe, expect, it } from "vitest"
import { UserRole } from "@/types"
import { canAccessArea, homePathFor, safeNextPath } from "./access"

describe("Unit: lib/access.ts", () => {
  describe("canAccessArea", () => {
    it("keeps students out of the admin and instructor sections", () => {
      expect(canAccessArea(UserRole.STUDENT, "student")).toBe(true)
      expect(canAccessArea(UserRole.STUDENT, "admin")).toBe(false)
      expect(canAccessArea(UserRole.STUDENT, "instructor")).toBe(false)
    })

    it("keeps instructors out of the admin section", () => {
      for (const role of [UserRole.INSTRUCTOR, UserRole.ASSISTANT_INSTRUCTOR]) {
        expect(canAccessArea(role, "instructor")).toBe(true)
        expect(canAccessArea(role, "admin")).toBe(false)
        expect(canAccessArea(role, "student")).toBe(false)
      }
    })

    it("lets admins into the admin and instructor sections only", () => {
      for (const role of [UserRole.SUPER_ADMIN, UserRole.ORGANIZATION_OWNER]) {
        expect(canAccessArea(role, "admin")).toBe(true)
        expect(canAccessArea(role, "instructor")).toBe(true)
        expect(canAccessArea(role, "student")).toBe(false)
      }
    })

    it("denies everything when there is no role", () => {
      for (const area of ["admin", "instructor", "student"] as const) {
        expect(canAccessArea(null, area)).toBe(false)
        expect(canAccessArea(undefined, area)).toBe(false)
      }
    })
  })

  describe("homePathFor", () => {
    it("sends each role to its own dashboard", () => {
      expect(homePathFor(UserRole.STUDENT)).toBe("/student/dashboard")
      expect(homePathFor(UserRole.INSTRUCTOR)).toBe("/instructor/dashboard")
      expect(homePathFor(UserRole.SUPER_ADMIN)).toBe("/admin/dashboard")
      expect(homePathFor(null)).toBe("/student/dashboard")
    })
  })

  describe("safeNextPath", () => {
    it("accepts same-site paths", () => {
      expect(safeNextPath("/student/exams")).toBe("/student/exams")
      expect(safeNextPath("/exam-taking/abc?x=1")).toBe("/exam-taking/abc?x=1")
    })

    it("rejects off-site and looping targets", () => {
      for (const next of ["//evil.example", "https://evil.example", "/\\evil.example", "javascript:alert(1)", "/login", "/register", "", null, undefined]) {
        expect(safeNextPath(next)).toBeNull()
      }
    })
  })
})
