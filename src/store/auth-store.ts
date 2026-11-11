import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, UserRole } from "@/types";
import { authService } from "@/services";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /**
   * False until the persisted session has been read back from localStorage.
   * Guards against redirecting a signed-in user to /login on a hard load,
   * when the store still holds its pre-rehydration defaults.
   */
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
  isStudent: () => boolean;
  isInstructor: () => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        const foundUser = await authService.login(email, password).catch(() => null);

        if (foundUser) {
          set({ user: foundUser, isAuthenticated: true, isLoading: false });
          return true;
        }
        set({ isLoading: false });
        return false;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      checkAuth: async () => {
        const { user } = get();
        if (user) {
          set({ isAuthenticated: true });
        }
      },

      hasRole: (...roles) => {
        const { user } = get();
        if (!user) return false;
        return roles.includes(user.role);
      },

      isStudent: () => get().user?.role === UserRole.STUDENT,
      isInstructor: () =>
        get().user?.role === UserRole.INSTRUCTOR ||
        get().user?.role === UserRole.ASSISTANT_INSTRUCTOR,
      isAdmin: () =>
        get().user?.role === UserRole.SUPER_ADMIN ||
        get().user?.role === UserRole.ORGANIZATION_OWNER,
    }),
    {
      name: "examflow-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
      // Fires once persist has finished reading storage. AuthProvider sets the
      // same flag from a mount effect, so a read failure here (corrupt entry,
      // storage blocked) still cannot leave the app stuck on a spinner.
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
