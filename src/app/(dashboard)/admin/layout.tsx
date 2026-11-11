import { RoleRoute } from "@/components/auth/role-route"

export default function AdminAreaLayout({ children }: { children: React.ReactNode }) {
  return <RoleRoute area="admin">{children}</RoleRoute>
}
