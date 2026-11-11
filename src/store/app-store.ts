import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  currentOrganizationId: string | null;
  setCurrentOrganizationId: (id: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Drives the mobile off-canvas drawer only; it must start closed so a
      // phone does not load with the navigation covering the page.
      sidebarOpen: false,
      sidebarCollapsed: false,
      currentOrganizationId: null,

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      setCurrentOrganizationId: (id) => set({ currentOrganizationId: id }),
    }),
    {
      name: "examflow-app",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        currentOrganizationId: state.currentOrganizationId,
      }),
    }
  )
);
