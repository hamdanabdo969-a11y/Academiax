"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { supportService } from "@/services/mock-service"
import { SupportTicket } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

const statusVariant: Record<string, "success" | "warning" | "info" | "secondary"> = {
  resolved: "success",
  in_progress: "info",
  open: "warning",
  closed: "secondary",
}

const priorityVariant: Record<string, "destructive" | "warning" | "info" | "secondary"> = {
  urgent: "destructive",
  high: "warning",
  medium: "info",
  low: "secondary",
}

export default function SupportTicketsPage() {
  const { t } = useTranslation()
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supportService.getTickets().then((res) => {
      setTickets(res.data)
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <PageHeader title={t("dashboard.admin.supportTickets.title")} description={t("dashboard.admin.supportTickets.description")} />

      <DataTable
        columns={[
          { id: "subject", header: t("dashboard.admin.supportTickets.subjectColumn"), cell: (ticket: SupportTicket) => (
            <div>
              <p className="text-sm font-medium">{ticket.subject}</p>
              <p className="text-xs text-muted-foreground">{ticket.userName} ({ticket.userEmail})</p>
            </div>
          )},
          { id: "category", header: "Category", accessorKey: "category" },
          { id: "status", header: t("dashboard.admin.supportTickets.statusColumn"), cell: (ticket: SupportTicket) => (
            <Badge variant={statusVariant[ticket.status]} className="capitalize">{t(`dashboard.admin.supportTickets.${ticket.status.replace(/_([a-z])/g, (_, c) => c.toUpperCase())}`)}</Badge>
          )},
          { id: "priority", header: t("dashboard.admin.supportTickets.priorityColumn"), cell: (ticket: SupportTicket) => (
            <Badge variant={priorityVariant[ticket.priority]} className="capitalize">{t(`dashboard.admin.supportTickets.${ticket.priority}`)}</Badge>
          )},
          { id: "assignedTo", header: t("dashboard.admin.supportTickets.assignedToColumn"), cell: (ticket: SupportTicket) => ticket.assignedTo || "-" },
          { id: "created", header: "Created", cell: (ticket: SupportTicket) => ticket.createdAt.toLocaleDateString() },
        ]}
        data={tickets}
        isLoading={loading}
      />
    </div>
  )
}
