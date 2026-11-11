import { AuthError, ServiceError, isOffline } from "../errors";

/** The parts of Supabase's auth and PostgREST errors this adapter reads. */
interface SupabaseErrorLike {
  message?: string;
  code?: string;
  status?: number;
  name?: string;
}

const isNetworkFailure = (error: SupabaseErrorLike) =>
  isOffline() ||
  error.name === "AuthRetryableFetchError" ||
  /failed to fetch|networkerror|load failed|network request failed/i.test(error.message || "");

export function toAuthError(error: SupabaseErrorLike): AuthError {
  if (isNetworkFailure(error)) return new AuthError("NETWORK", error.message);

  switch (error.code) {
    case "invalid_credentials":
      return new AuthError("INVALID_CREDENTIALS", error.message);
    case "email_not_confirmed":
      return new AuthError("EMAIL_NOT_CONFIRMED", error.message);
    case "user_already_exists":
    case "email_exists":
      return new AuthError("EMAIL_TAKEN", error.message);
    case "weak_password":
      return new AuthError("WEAK_PASSWORD", error.message);
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return new AuthError("RATE_LIMITED", error.message);
  }

  if (error.status === 429) return new AuthError("RATE_LIMITED", error.message);
  // Older Auth servers send no code for a wrong password, only this status.
  if (error.status === 400 && /invalid login credentials/i.test(error.message || "")) {
    return new AuthError("INVALID_CREDENTIALS", error.message);
  }
  return new AuthError("UNKNOWN", error.message);
}

/**
 * Maps a PostgREST or RPC error. An RPC can signal a closed session by raising
 * an exception whose message contains SESSION_CLOSED, SESSION_EXPIRED or
 * ALREADY_SUBMITTED (see docs/integration/05-supabase-contract.md).
 */
export function toServiceError(error: SupabaseErrorLike): ServiceError {
  const message = error.message || "";

  if (isNetworkFailure(error)) return new ServiceError("NETWORK", message);
  if (/SESSION_CLOSED|SESSION_EXPIRED|ALREADY_SUBMITTED|DEADLINE_PASSED/i.test(message)) {
    return new ServiceError("SESSION_CLOSED", message);
  }
  if (error.status === 401 || error.code === "PGRST301" || /jwt expired|invalid jwt/i.test(message)) {
    return new ServiceError("UNAUTHENTICATED", message);
  }
  // 42501: insufficient_privilege, which is what an RLS refusal raises.
  if (error.status === 403 || error.code === "42501") return new ServiceError("FORBIDDEN", message);
  // PGRST116: a single row was requested and none (or several) matched.
  if (error.status === 404 || error.code === "PGRST116") return new ServiceError("NOT_FOUND", message);
  return new ServiceError("UNKNOWN", message);
}
