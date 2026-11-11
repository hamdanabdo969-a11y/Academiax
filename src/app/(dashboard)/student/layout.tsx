import { RoleRoute } from "@/components/auth/role-route"

export default function StudentAreaLayout({ children }: { children: React.ReactNode }) {
  return <RoleRoute area="student">{children}</RoleRoute>
}
