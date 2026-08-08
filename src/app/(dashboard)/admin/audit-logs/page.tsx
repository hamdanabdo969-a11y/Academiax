"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"
import { auditService } from "@/services/mock-service"
import { AuditLog } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

export default function AuditLogsPage() {
  const { t } = useTranslation()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    auditService.getLogs().then((res) => {
      setLogs(res.data)
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <PageHeader title={t("dashboard.admin.auditLogs.title")} description={t("dashboard.admin.auditLogs.description")} />

      <DataTable
        columns={[
          { id: "user", header: t("dashboard.admin.auditLogs.userColumn"), cell: (l: AuditLog) => (
            <div>
              <p className="text-sm font-medium">{l.userName}</p>
            </div>
          )},
          { id: "action", header: t("dashboard.admin.auditLogs.actionColumn"), cell: (l: AuditLog) => (
            <Badge variant={l.action === "LOGIN" || l.action === "LOGOUT" ? "info" : l.action === "CREATE" ? "success" : l.action === "DELETE" ? "destructive" : "warning"}>
              {l.action}
            </Badge>
          )},
          { id: "resource", header: t("dashboard.admin.auditLogs.resourceColumn"), accessorKey: "resource" },
          { id: "details", header: t("dashboard.admin.auditLogs.detailsColumn"), cell: (l: AuditLog) => <span className="text-sm">{l.details || "-"}</span> },
          { id: "ip", header: t("dashboard.admin.auditLogs.ipAddressColumn"), accessorKey: "ip" },
          { id: "timestamp", header: t("dashboard.admin.auditLogs.timestampColumn"), cell: (l: AuditLog) => (
            <div className="flex items-center gap-1 text-sm">
              <Clock className="h-3 w-3" />
              {l.createdAt.toLocaleString()}
            </div>
          )},
        ]}
        data={logs}
        isLoading={loading}
      />
    </div>
  )
}
