import { getSupabase } from "@/lib/supabase";
import { UserRole, type User } from "@/types";
import type { DbRole } from "@/types/db";
import type { UserService } from "../types";
import { toServiceError } from "./errors";
import { profileToUser } from "./mappers";

/**
 * Users are rows of `profiles`. What a caller can see is decided by RLS:
 * students get only their own row, admins get all of them. Email appears only
 * if the table has the optional `email` column, since auth.users is not
 * readable from the browser.
 */

const DB_ROLE: Partial<Record<UserRole, DbRole>> = {
  [UserRole.STUDENT]: "student",
  [UserRole.SUPER_ADMIN]: "admin",
  [UserRole.ORGANIZATION_OWNER]: "admin",
  [UserRole.INSTRUCTOR]: "instructor",
  [UserRole.ASSISTANT_INSTRUCTOR]: "instructor",
};

/** Escapes the characters PostgREST treats as pattern or list syntax. */
const likeTerm = (search: string) => search.replace(/[%_,()\\]/g, (char) => `\\${char}`);

async function listByRole(role: DbRole): Promise<User[]> {
  const { data, error } = await getSupabase().from("profiles").select("*").eq("role", role).order("full_name");
  if (error) throw toServiceError(error);
  return (data ?? []).map((row) => profileToUser(row));
}

export const supabaseUserService: UserService = {
  getUsers: async (params) => {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const from = (page - 1) * pageSize;

    let query = getSupabase().from("profiles").select("*", { count: "exact" });
    if (params?.search) query = query.ilike("full_name", `%${likeTerm(params.search)}%`);
    const dbRole = params?.role ? DB_ROLE[params.role as UserRole] : undefined;
    if (dbRole) query = query.eq("role", dbRole);

    const { data, error, count } = await query.order("full_name").range(from, from + pageSize - 1);
    if (error) throw toServiceError(error);

    return {
      data: (data ?? []).map((row) => profileToUser(row)),
      pagination: { page, pageSize, total: count ?? 0 },
    };
  },

  getUserById: async (id) => {
    const { data, error } = await getSupabase().from("profiles").select("*").eq("id", id).maybeSingle();
    if (error) throw toServiceError(error);
    return data ? profileToUser(data) : undefined;
  },

  getInstructors: () => listByRole("instructor"),
  getStudents: () => listByRole("student"),
};
