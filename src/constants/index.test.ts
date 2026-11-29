import { describe, it, expect } from "vitest"
import {
  APP_NAME,
  APP_DESCRIPTION,
  APP_VERSION,
  ROLES,
  EXAM_STATUS,
  QUESTION_TYPES,
  SUBSCRIPTION_PLANS,
  getRoleSegment,
  NAVIGATION,
  PAGINATION,
  SIDEBAR_WIDTH,
  SIDEBAR_COLLAPSED_WIDTH,
  HEADER_HEIGHT,
} from "./index"

describe("Unit: constants/index.ts", () => {
  it("defines core app branding metadata", () => {
    expect(APP_NAME).toBe("ExamFlow")
    expect(APP_DESCRIPTION).toBeDefined()
    expect(APP_VERSION).toBe("1.0.0")
  })

  it("defines user roles", () => {
    expect(ROLES.SUPER_ADMIN).toBe("SUPER_ADMIN")
    expect(ROLES.ORGANIZATION_OWNER).toBe("ORGANIZATION_OWNER")
    expect(ROLES.INSTRUCTOR).toBe("INSTRUCTOR")
    expect(ROLES.ASSISTANT_INSTRUCTOR).toBe("ASSISTANT_INSTRUCTOR")
    expect(ROLES.STUDENT).toBe("STUDENT")
  })

  it("defines exam statuses", () => {
    expect(EXAM_STATUS.DRAFT).toBe("DRAFT")
    expect(EXAM_STATUS.SCHEDULED).toBe("SCHEDULED")
    expect(EXAM_STATUS.ACTIVE).toBe("ACTIVE")
    expect(EXAM_STATUS.COMPLETED).toBe("COMPLETED")
    expect(EXAM_STATUS.CANCELLED).toBe("CANCELLED")
    expect(EXAM_STATUS.ARCHIVED).toBe("ARCHIVED")
  })

  it("defines 10 distinct question types", () => {
    const types = Object.keys(QUESTION_TYPES)
    expect(types).toHaveLength(10)
    expect(types).toContain("MULTIPLE_CHOICE")
    expect(types).toContain("SINGLE_CHOICE")
    expect(types).toContain("TRUE_FALSE")
    expect(types).toContain("ESSAY")
    expect(types).toContain("SHORT_ANSWER")
    expect(types).toContain("MATCHING")
    expect(types).toContain("ORDERING")
    expect(types).toContain("FILL_IN_BLANK")
    expect(types).toContain("FILE_UPLOAD")
    expect(types).toContain("CODING")
  })

  it("defines 4 subscription tiers with valid pricing", () => {
    expect(SUBSCRIPTION_PLANS).toHaveLength(4)
    const tiers = SUBSCRIPTION_PLANS.map((p) => p.tier)
    expect(tiers).toEqual(["FREE", "STARTER", "PROFESSIONAL", "ENTERPRISE"])

    const freePlan = SUBSCRIPTION_PLANS.find((p) => p.tier === "FREE")
    expect(freePlan?.price).toBe(0)

    const enterprise = SUBSCRIPTION_PLANS.find((p) => p.tier === "ENTERPRISE")
    expect(enterprise?.maxStudents).toBe(-1)
  })

  it("maps roles to route segments accurately", () => {
    expect(getRoleSegment("super_admin")).toBe("admin")
    expect(getRoleSegment("organization_owner")).toBe("admin")
    expect(getRoleSegment("instructor")).toBe("instructor")
    expect(getRoleSegment("assistant_instructor")).toBe("instructor")
    expect(getRoleSegment("student")).toBe("student")
    expect(getRoleSegment("unknown")).toBe("student")
    expect(getRoleSegment(null)).toBe("student")
  })

  it("configures navigation items for all personas with required routes", () => {
    expect(NAVIGATION.student).toBeDefined()
    expect(NAVIGATION.student.some((item) => item.href === "/student/dashboard")).toBe(true)
    expect(NAVIGATION.instructor).toBeDefined()
    expect(NAVIGATION.instructor.some((item) => item.href === "/instructor/dashboard")).toBe(true)
    expect(NAVIGATION.admin).toBeDefined()
    expect(NAVIGATION.admin.some((item) => item.href === "/admin/dashboard")).toBe(true)
  })

  it("defines standard layout dimensions and pagination options", () => {
    expect(SIDEBAR_WIDTH).toBe(280)
    expect(SIDEBAR_COLLAPSED_WIDTH).toBe(72)
    expect(HEADER_HEIGHT).toBe(64)
    expect(PAGINATION.DEFAULT_PAGE_SIZE).toBe(10)
    expect(PAGINATION.PAGE_SIZE_OPTIONS).toEqual([10, 20, 50, 100])
  })
})
