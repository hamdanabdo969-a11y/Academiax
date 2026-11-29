/**
 * Errors the service layer throws. The UI switches on `code` and shows a
 * translated message; `message` is for logs only.
 */

export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "EMAIL_NOT_CONFIRMED"
  | "PROFILE_MISSING"
  | "EMAIL_TAKEN"
  | "WEAK_PASSWORD"
  | "RATE_LIMITED"
  | "NETWORK"
  | "UNKNOWN";

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message?: string) {
    super(message || code);
    this.name = "AuthError";
    this.code = code;
  }
}

export type ServiceErrorCode =
  /** No usable session: signed out, or the token expired and could not refresh. */
  | "UNAUTHENTICATED"
  /** Refused by Row Level Security or by a rule inside an RPC. */
  | "FORBIDDEN"
  | "NOT_FOUND"
  /** The exam session's deadline has passed or it was already submitted. */
  | "SESSION_CLOSED"
  /** The request never reached the server. Safe to retry. */
  | "NETWORK"
  | "UNKNOWN";

export class ServiceError extends Error {
  readonly code: ServiceErrorCode;
  /** True when retrying the same request may succeed. */
  readonly retryable: boolean;

  constructor(code: ServiceErrorCode, message?: string) {
    super(message || code);
    this.name = "ServiceError";
    this.code = code;
    this.retryable = code === "NETWORK" || code === "UNKNOWN";
  }
}

export function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}
