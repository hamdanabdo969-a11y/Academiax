import { describe, it, expect, beforeEach, vi } from "vitest"
import { useAuthStore } from "./auth-store"
import { UserRole } from "@/types"

describe("Unit: store/auth-store.ts", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: true,
      error: null,
      sessionExpired: false,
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

  it("records why a sign-in failed", async () => {
    await useAuthStore.getState().login("nonexistent@user.com", "wrong")
    expect(useAuthStore.getState().error).toBe("INVALID_CREDENTIALS")

    await useAuthStore.getState().login("student1@example.com", "any-password")
    expect(useAuthStore.getState().error).toBeNull()
  })

  it("restores the session on init and flags a session that ends on its own", async () => {
    vi.resetModules()
    const { authService } = await import("@/services")
    const { useAuthStore: store } = await import("./auth-store")

    await authService.signIn("student1@example.com", "any-password")
    await store.getState().init()
    expect(store.getState().hasHydrated).toBe(true)
    expect(store.getState().user?.email).toBe("student1@example.com")

    // The auth service ends the session without logout() being called, as
    // happens when a refresh token expires or is revoked.
    await authService.signOut()
    expect(store.getState().isAuthenticated).toBe(false)
    expect(store.getState().sessionExpired).toBe(true)
  })

  it("does not flag a deliberate logout as an expired session", async () => {
    vi.resetModules()
    const { useAuthStore: store } = await import("./auth-store")

    await store.getState().init()
    await store.getState().login("student1@example.com", "any-password")
    await store.getState().logout()

    expect(store.getState().isAuthenticated).toBe(false)
    expect(store.getState().sessionExpired).toBe(false)
  })

  it("registers a student and signs them in", async () => {
    const outcome = await useAuthStore.getState().register({
      name: "Store Test",
      email: `store.${Date.now()}@example.com`,
      password: "longenough",
    })
    expect(outcome).toBe("signed-in")
    expect(useAuthStore.getState().user?.role).toBe(UserRole.STUDENT)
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
