import type { Paginated, PageParams } from "../types";

/**
 * Domains the Supabase contract does not cover yet (see
 * docs/integration/05-supabase-contract.md). Their reads resolve to empty
 * results so the pages render an empty state instead of hanging, and each
 * domain logs once so the gap is visible during development.
 */
const warned = new Set<string>();

export function warnUnsupported(domain: string): void {
  if (warned.has(domain)) return;
  warned.add(domain);
  console.warn(
    `[examflow] "${domain}" has no table in the Supabase contract; returning empty data. ` +
      "See docs/integration/05-supabase-contract.md."
  );
}

export function emptyPage<T>(domain: string, params?: PageParams): Paginated<T> {
  warnUnsupported(domain);
  return {
    data: [],
    pagination: { page: params?.page || 1, pageSize: params?.pageSize || 10, total: 0 },
  };
}

export class UnsupportedOperationError extends Error {
  constructor(operation: string) {
    super(`${operation} is not available with the Supabase data source yet.`);
    this.name = "UnsupportedOperationError";
  }
}
