import { describe, it, expect, beforeEach } from "vitest"
import { useAuthStore } from "@/store/auth-store"
import { UserRole } from "@/types"
import { getRoleSegment, ROLE_SEGMENTS } from "@/constants"

describe("Security: Role-Based Access Control and Authorization Boundaries", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: true,
    })
  })

  it("denies unauthenticated users access to role privileges", () => {
    const { isStudent, isInstructor, isAdmin, hasRole } = useAuthStore.getState()
    expect(isStudent()).toBe(false)
    expect(isInstructor()).toBe(false)
    expect(isAdmin()).toBe(false)
    expect(hasRole(UserRole.SUPER_ADMIN)).toBe(false)
    expect(hasRole(UserRole.INSTRUCTOR)).toBe(false)
    expect(hasRole(UserRole.STUDENT)).toBe(false)
  })

  it("prevents STUDENT role from claiming instructor or admin privileges", () => {
    useAuthStore.setState({
      user: {
        id: "student-1",
        name: "Test Student",
        email: "student@example.com",
        role: UserRole.STUDENT,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      isAuthenticated: true,
    })

    const { isStudent, isInstructor, isAdmin, hasRole } = useAuthStore.getState()
    expect(isStudent()).toBe(true)
    expect(isInstructor()).toBe(false)
    expect(isAdmin()).toBe(false)
    expect(hasRole(UserRole.SUPER_ADMIN)).toBe(false)
    expect(hasRole(UserRole.ORGANIZATION_OWNER)).toBe(false)
    expect(hasRole(UserRole.INSTRUCTOR)).toBe(false)
  })

  it("prevents INSTRUCTOR role from claiming admin privileges", () => {
    useAuthStore.setState({
      user: {
        id: "instructor-1",
        name: "Dr. Instructor",
        email: "instructor@example.com",
        role: UserRole.INSTRUCTOR,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      isAuthenticated: true,
    })

    const { isStudent, isInstructor, isAdmin, hasRole } = useAuthStore.getState()
    expect(isStudent()).toBe(false)
    expect(isInstructor()).toBe(true)
    expect(isAdmin()).toBe(false)
    expect(hasRole(UserRole.SUPER_ADMIN)).toBe(false)
    expect(hasRole(UserRole.ORGANIZATION_OWNER)).toBe(false)
  })

  it("grants admin privileges exclusively to SUPER_ADMIN and ORGANIZATION_OWNER", () => {
    useAuthStore.setState({
      user: {
        id: "admin-1",
        name: "Super Admin",
        email: "admin@example.com",
        role: UserRole.SUPER_ADMIN,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      isAuthenticated: true,
    })

    const { isAdmin, isInstructor, isStudent } = useAuthStore.getState()
    expect(isAdmin()).toBe(true)
    expect(isInstructor()).toBe(false)
    expect(isStudent()).toBe(false)
  })

  it("maps user roles strictly to authorized dashboard route segments", () => {
    expect(getRoleSegment(UserRole.STUDENT)).toBe("student")
    expect(getRoleSegment(UserRole.INSTRUCTOR)).toBe("instructor")
    expect(getRoleSegment(UserRole.ASSISTANT_INSTRUCTOR)).toBe("instructor")
    expect(getRoleSegment(UserRole.SUPER_ADMIN)).toBe("admin")
    expect(getRoleSegment(UserRole.ORGANIZATION_OWNER)).toBe("admin")

    // Fallback security: invalid or unexpected role strings default safely to least-privilege 'student'
    expect(getRoleSegment("MALICIOUS_ROLE")).toBe("student")
    expect(getRoleSegment("")).toBe("student")
    expect(getRoleSegment(null)).toBe("student")
    expect(getRoleSegment(undefined)).toBe("student")
  })
})
