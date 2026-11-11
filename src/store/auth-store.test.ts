import { describe, it, expect, beforeEach } from "vitest"
import { useAuthStore } from "./auth-store"
import { UserRole } from "@/types"

describe("Unit: store/auth-store.ts", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: true,
    })
  })

  it("initializes with logged-out defaults", () => {
    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.isAuthenticated).toBe(false)
    expect(state.isLoading).toBe(false)
  })

  it("sets user and updates isAuthenticated", () => {
    const mockUser = {
      id: "u-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.STUDENT,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
    }

    useAuthStore.getState().setUser(mockUser)
    expect(useAuthStore.getState().user).toEqual(mockUser)
    expect(useAuthStore.getState().isAuthenticated).toBe(true)

    useAuthStore.getState().setUser(null)
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it("logs in with valid mock credentials", async () => {
    const success = await useAuthStore.getState().login("student1@example.com", "any-password")
    expect(success).toBe(true)
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().user?.email).toBe("student1@example.com")
  })

  it("fails login with invalid email", async () => {
    const success = await useAuthStore.getState().login("nonexistent@user.com", "wrong")
    expect(success).toBe(false)
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
  })

  it("logs out correctly", () => {
    useAuthStore.setState({
      user: {
        id: "u-1",
        email: "test@example.com",
        name: "Test",
        role: UserRole.INSTRUCTOR,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      isAuthenticated: true,
    })

    useAuthStore.getState().logout()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it("checks role helper functions correctly", () => {
    const store = useAuthStore.getState()
    expect(store.hasRole(UserRole.STUDENT)).toBe(false)

    useAuthStore.setState({
      user: {
        id: "u-1",
        email: "student@example.com",
        name: "Student",
        role: UserRole.STUDENT,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      },
      isAuthenticated: true,
    })

    expect(useAuthStore.getState().isStudent()).toBe(true)
    expect(useAuthStore.getState().isInstructor()).toBe(false)
    expect(useAuthStore.getState().isAdmin()).toBe(false)
    expect(useAuthStore.getState().hasRole(UserRole.STUDENT)).toBe(true)
    expect(useAuthStore.getState().hasRole(UserRole.INSTRUCTOR)).toBe(false)
  })
})
