import { getSupabase } from "@/lib/supabase";
import type { User } from "@/types";
import { AuthError } from "../errors";
import type { AuthService } from "../types";
import { toAuthError } from "./errors";
import { profileToUser, type AuthIdentity } from "./mappers";

/**
 * Supabase Auth (email and password). The role is read from the caller's own
 * row in `profiles`; it is never taken from the JWT's user_metadata, which a
 * user can edit.
 */

async function loadUser(identity: AuthIdentity): Promise<User> {
  const { data, error } = await getSupabase().from("profiles").select("*").eq("id", identity.id).maybeSingle();

  if (error) throw toAuthError(error);
  // Signed in, but no profile row: the sign-up trigger did not run or RLS
  // hides the row. Without a role the app cannot decide what to show.
  if (!data) throw new AuthError("PROFILE_MISSING");

  return profileToUser(data, identity);
}

const origin = () => (typeof window === "undefined" ? "" : window.location.origin);

export const supabaseAuthService: AuthService = {
  signIn: async (email, password) => {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw toAuthError(error);

    try {
      return await loadUser(data.user);
    } catch (profileError) {
      // Do not leave a half-usable session behind.
      await supabase.auth.signOut().catch(() => {});
      throw profileError;
    }
  },

  signUp: async ({ name, email, password }) => {
    const { data, error } = await getSupabase().auth.signUp({
      email: email.trim(),
      password,
      options: {
        // Read by the database trigger that creates the profiles row.
        data: { full_name: name.trim() },
        emailRedirectTo: `${origin()}/login`,
      },
    });
    if (error) throw toAuthError(error);

    // With "Confirm email" on, there is a user but no session yet.
    if (!data.session || !data.user) return { user: null, needsEmailConfirmation: true };
    return { user: await loadUser(data.user), needsEmailConfirmation: false };
  },

  signOut: async () => {
    const { error } = await getSupabase().auth.signOut();
    if (error) throw toAuthError(error);
  },

  getCurrentUser: async () => {
    // Reads the stored session and refreshes it if the access token expired.
    const { data, error } = await getSupabase().auth.getSession();
    if (error || !data.session) return null;

    try {
      return await loadUser(data.session.user);
    } catch (profileError) {
      if (profileError instanceof AuthError && profileError.code === "PROFILE_MISSING") return null;
      throw profileError;
    }
  },

  onAuthChange: (listener) => {
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      // supabase-js holds a lock while this callback runs; calling back into
      // the client synchronously here deadlocks, so defer the profile read.
      setTimeout(async () => {
        if (event === "SIGNED_OUT" || !session) {
          listener({ type: "SIGNED_OUT" });
          return;
        }
        if (event === "PASSWORD_RECOVERY") {
          listener({ type: "PASSWORD_RECOVERY" });
          return;
        }
        if (event === "SIGNED_IN" || event === "USER_UPDATED") {
          try {
            listener({ type: "SIGNED_IN", user: await loadUser(session.user) });
          } catch {
            // A failed profile read is reported by the call that started the
            // sign-in; a background refresh has nobody to report it to.
          }
        }
      }, 0);
    });

    return () => data.subscription.unsubscribe();
  },

  requestPasswordReset: async (email) => {
    const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${origin()}/reset-password`,
    });
    // Rate limits and network failures are worth telling the user about; an
    // unknown address is not, and Supabase does not report it anyway.
    if (error) throw toAuthError(error);
  },

  updatePassword: async (password) => {
    const { error } = await getSupabase().auth.updateUser({ password });
    if (error) throw toAuthError(error);
  },
};
