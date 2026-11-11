import { RoleRoute } from "@/components/auth/role-route"

export default function InstructorAreaLayout({ children }: { children: React.ReactNode }) {
  return <RoleRoute area="instructor">{children}</RoleRoute>
}
