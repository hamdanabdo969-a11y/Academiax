import { getRoleSegment } from "@/constants";
import { UserRole } from "@/types";

/** The three role-scoped sections of the dashboard, by URL segment. */
export type Area = "admin" | "instructor" | "student";

const ADMIN_ROLES: UserRole[] = [UserRole.SUPER_ADMIN, UserRole.ORGANIZATION_OWNER];
const INSTRUCTOR_ROLES: UserRole[] = [UserRole.INSTRUCTOR, UserRole.ASSISTANT_INSTRUCTOR];

/**
 * Which roles may open which section. This decides what the UI shows; it is
 * not a security boundary. The data behind every page is protected by Row
 * Level Security, so a user who forces their way to a page sees it empty.
 *
 * Admins may enter the instructor section because exam authoring lives there
 * and the Supabase contract has only two roles, student and admin.
 */
export function canAccessArea(role: UserRole | null | undefined, area: Area): boolean {
  if (!role) return false;

  switch (area) {
    case "admin":
      return ADMIN_ROLES.includes(role);
    case "instructor":
      return INSTRUCTOR_ROLES.includes(role) || ADMIN_ROLES.includes(role);
    case "student":
      return role === UserRole.STUDENT;
  }
}

/** Where a signed-in user belongs when they have no better destination. */
export function homePathFor(role: UserRole | null | undefined): string {
  return `/${getRoleSegment(role)}/dashboard`;
}

/**
 * Validates a post-login redirect target. Only same-site absolute paths are
 * allowed, which rules out `//evil.example` and `https://evil.example`.
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  if (next.startsWith("/login") || next.startsWith("/register")) return null;
  return next;
}
