"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { User, UserRole } from "@/types"
import { userService } from "@/services/mock-service"
import { useTranslation } from "@/hooks/use-translation"

const roleVariant: Record<string, "default" | "success" | "warning" | "info" | "secondary" | "destructive"> = {
  SUPER_ADMIN: "destructive",
  ORGANIZATION_OWNER: "default",
  INSTRUCTOR: "info",
  ASSISTANT_INSTRUCTOR: "warning",
  STUDENT: "success",
}

export default function AdminUsersPage() {
  const { t } = useTranslation()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    userService.getUsers().then((res) => {
      setUsers(res.data)
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <PageHeader title={t("dashboard.admin.users.title")} description={t("dashboard.admin.users.description")} />

      <DataTable
        columns={[
          { id: "name", header: t("dashboard.admin.users.nameColumn"), cell: (u: User) => (
            <div className="flex items-center gap-2">
              <Avatar src={u.avatar} alt={u.name} fallback={u.name.charAt(0)} size="sm" />
              <div>
                <p className="text-sm font-medium">{u.name}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
            </div>
          )},
          { id: "role", header: t("dashboard.admin.users.roleColumn"), cell: (u: User) => <Badge variant={roleVariant[u.role]}>{u.role.replace(/_/g, " ")}</Badge> },
          { id: "status", header: t("dashboard.admin.users.statusColumn"), cell: (u: User) => <Badge variant={u.isActive ? "success" : "destructive"}>{u.isActive ? "Active" : "Inactive"}</Badge> },
          { id: "lastLogin", header: t("dashboard.admin.users.lastActiveColumn"), cell: (u: User) => u.lastLogin?.toLocaleDateString() || "Never" },
          { id: "created", header: "Joined", cell: (u: User) => u.createdAt.toLocaleDateString() },
        ]}
        data={users}
        isLoading={loading}
        searchable
        searchValue={search}
        onSearchChange={setSearch}
      />
    </div>
  )
}
