/**
 * Date mapping at the service boundary.
 *
 * Inside the app a timestamp is always a `Date`. On the wire (Supabase rows,
 * RPC results, JSON, localStorage) it is always an ISO 8601 string. Adapters
 * convert with these helpers on the way in and out, so no page or component
 * ever has to ask which of the two it was handed.
 */

export type Timestamp = string;
export type DateInput = Date | string | number | null | undefined;

/** Parses anything date-like. Returns undefined for empty or unparseable input. */
export function toDate(value: DateInput): Date | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** For required columns: a missing or malformed value is a contract violation. */
export function requireDate(value: DateInput, field: string): Date {
  const date = toDate(value);
  if (!date) throw new MappingError(`Expected a timestamp in "${field}" but received ${JSON.stringify(value)}.`);
  return date;
}

/** `Date` (or date-like) to an ISO string for the wire. */
export function toTimestamp(value: DateInput): Timestamp | undefined {
  return toDate(value)?.toISOString();
}

export class MappingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MappingError";
  }
}

/** Replaces the wire type of the listed keys with `Date`. */
export type Revived<T, K extends keyof T> = Omit<T, K> & {
  [P in K]: undefined extends T[P] ? Date | undefined : null extends T[P] ? Date | undefined : Date;
};

/**
 * Converts the named timestamp fields of a wire object to `Date`. Fields that
 * are absent or null become undefined, matching the optional `Date` fields on
 * the domain types.
 */
export function reviveDates<T extends object, K extends keyof T>(row: T, fields: readonly K[]): Revived<T, K> {
  const result = { ...row } as Record<string, unknown>;
  for (const field of fields) {
    result[field as string] = toDate(row[field] as DateInput);
  }
  return result as Revived<T, K>;
}

/** Deep-converts every `Date` in a value to an ISO string, for request bodies. */
export function serializeDates<T>(value: T): unknown {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(serializeDates);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, serializeDates(v)]));
  }
  return value;
}

/** Timestamp fields of each domain entity, for adapters that return JSON-shaped data. */
export const DATE_FIELDS = {
  user: ["createdAt", "updatedAt", "lastLogin"],
  organization: ["createdAt", "updatedAt", "subscriptionExpiry"],
  course: ["createdAt", "updatedAt"],
  exam: ["createdAt", "updatedAt", "startDate", "endDate"],
  submission: ["startedAt", "submittedAt", "gradedAt"],
  certificate: ["issuedAt"],
  notification: ["createdAt"],
  auditLog: ["createdAt"],
  payment: ["createdAt"],
  ticket: ["createdAt", "updatedAt"],
} as const;
