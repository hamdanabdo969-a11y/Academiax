import { describe, it, expect } from "vitest"
import { useAppStore } from "./app-store"

describe("Unit: store/app-store.ts", () => {
  it("toggles sidebar open state", () => {
    useAppStore.setState({ sidebarOpen: false })
    useAppStore.getState().toggleSidebar()
    expect(useAppStore.getState().sidebarOpen).toBe(true)

    useAppStore.getState().setSidebarOpen(false)
    expect(useAppStore.getState().sidebarOpen).toBe(false)
  })

  it("toggles sidebar collapse state", () => {
    useAppStore.getState().setSidebarCollapsed(true)
    expect(useAppStore.getState().sidebarCollapsed).toBe(true)
    useAppStore.getState().setSidebarCollapsed(false)
    expect(useAppStore.getState().sidebarCollapsed).toBe(false)
  })

  it("sets current organization ID", () => {
    useAppStore.getState().setCurrentOrganizationId("org-123")
    expect(useAppStore.getState().currentOrganizationId).toBe("org-123")
  })
})
