import { create } from "zustand";
import { User, UserRole } from "@/types";
import { authService } from "@/services";
import { AuthError, type AuthErrorCode } from "@/services/errors";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /** True while a sign-in or sign-up request is in flight. */
  isLoading: boolean;
  /**
   * False until the stored session has been checked. Route guards wait for it,
   * so a signed-in user is not bounced to /login on a hard load.
   */
  hasHydrated: boolean;
  /** Why the last sign-in or sign-up failed. Cleared when the next one starts. */
  error: AuthErrorCode | null;
  /** True when the session ended without the user asking: expired or revoked. */
  sessionExpired: boolean;

  setHasHydrated: (value: boolean) => void;
  setUser: (user: User | null) => void;
  /** Restores the session and starts listening for changes. Safe to call repeatedly. */
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { name: string; email: string; password: string }) => Promise<"signed-in" | "confirm-email" | "failed">;
  logout: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
  isStudent: () => boolean;
  isInstructor: () => boolean;
  isAdmin: () => boolean;
}

const errorCode = (error: unknown): AuthErrorCode => (error instanceof AuthError ? error.code : "UNKNOWN");

// Module state rather than store state: neither value should cause a render.
let initPromise: Promise<void> | null = null;
let signingOut = false;

/**
 * The signed-in user. Nothing here is persisted by the app: the session
 * belongs to the auth service (Supabase Auth, or the mock), and the user is
 * re-read from it on every load. Editing browser storage therefore cannot
 * change who the app thinks you are or what role you have.
 */
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  hasHydrated: false,
  error: null,
  sessionExpired: false,

  setHasHydrated: (value) => set({ hasHydrated: value }),

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  init: () => {
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const user = await authService.getCurrentUser();
        set({ user, isAuthenticated: !!user });
      } catch {
        // Unreachable auth server or missing configuration: treat as signed
        // out so the guards send the visitor to /login instead of hanging.
        set({ user: null, isAuthenticated: false });
      } finally {
        set({ hasHydrated: true });
      }

      try {
        authService.onAuthChange((change) => {
          if (change.type === "SIGNED_IN") {
            set({ user: change.user, isAuthenticated: true, sessionExpired: false });
          } else if (change.type === "SIGNED_OUT") {
            const hadUser = get().isAuthenticated;
            set({ user: null, isAuthenticated: false, sessionExpired: hadUser && !signingOut });
          }
        });
      } catch {
        // No auth backend to listen to; the state set above stands.
      }
    })();

    return initPromise;
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.signIn(email, password);
      set({ user, isAuthenticated: true, isLoading: false, sessionExpired: false });
      return true;
    } catch (error) {
      set({ isLoading: false, error: errorCode(error) });
      return false;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { user, needsEmailConfirmation } = await authService.signUp(data);
      if (user && !needsEmailConfirmation) {
        set({ user, isAuthenticated: true, isLoading: false, sessionExpired: false });
        return "signed-in";
      }
      set({ isLoading: false });
      return "confirm-email";
    } catch (error) {
      set({ isLoading: false, error: errorCode(error) });
      return "failed";
    }
  },

  logout: async () => {
    signingOut = true;
    // Clear local state first so the UI leaves the signed-in area at once,
    // even if the network request to end the session is slow or fails.
    set({ user: null, isAuthenticated: false, sessionExpired: false, error: null });
    try {
      await authService.signOut();
    } catch {
      // The local session is gone either way.
    } finally {
      signingOut = false;
    }
  },

  hasRole: (...roles) => {
    const { user } = get();
    if (!user) return false;
    return roles.includes(user.role);
  },

  isStudent: () => get().user?.role === UserRole.STUDENT,
  isInstructor: () =>
    get().user?.role === UserRole.INSTRUCTOR || get().user?.role === UserRole.ASSISTANT_INSTRUCTOR,
  isAdmin: () => get().user?.role === UserRole.SUPER_ADMIN || get().user?.role === UserRole.ORGANIZATION_OWNER,
}));
