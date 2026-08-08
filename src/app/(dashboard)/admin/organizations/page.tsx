"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, MoreHorizontal } from "lucide-react"
import { organizationService } from "@/services/mock-service"
import { Organization, SubscriptionTier } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

export default function AdminOrganizationsPage() {
  const { t } = useTranslation()
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    organizationService.getOrganizations().then((res) => {
      setOrganizations(res.data)
      setLoading(false)
    })
  }, [])

  const tierVariant: Record<string, "default" | "success" | "warning" | "info" | "secondary"> = {
    FREE: "secondary",
    STARTER: "info",
    PROFESSIONAL: "success",
    ENTERPRISE: "default",
  }

  return (
    <div>
      <PageHeader title={t("dashboard.admin.organizations.title")} description={t("dashboard.admin.organizations.description")}>
        <Button className="gap-1"><Plus className="h-4 w-4" /> {t("dashboard.admin.organizations.addOrganization")}</Button>
      </PageHeader>

      <DataTable
        columns={[
          { id: "name", header: t("dashboard.admin.organizations.nameColumn"), accessorKey: "name", sortable: true },
          { id: "slug", header: "Slug", accessorKey: "slug" },
          { id: "tier", header: t("dashboard.admin.organizations.planColumn"), cell: (o: Organization) => <Badge variant={tierVariant[o.subscriptionTier]}>{o.subscriptionTier.replace(/_/g, " ")}</Badge> },
          { id: "users", header: "Max Users", cell: (o: Organization) => o.maxUsers === -1 ? "Unlimited" : o.maxUsers },
          { id: "students", header: t("dashboard.admin.organizations.studentsColumn"), cell: (o: Organization) => o.maxStudents === -1 ? "Unlimited" : o.maxStudents },
          { id: "status", header: t("dashboard.admin.organizations.statusColumn"), cell: (o: Organization) => <Badge variant={o.isActive ? "success" : "destructive"}>{o.isActive ? t("dashboard.admin.organizations.active") : t("dashboard.admin.organizations.suspended")}</Badge> },
        ]}
        data={organizations}
        isLoading={loading}
        searchable
        searchValue={search}
        onSearchChange={setSearch}
      />
    </div>
  )
}
