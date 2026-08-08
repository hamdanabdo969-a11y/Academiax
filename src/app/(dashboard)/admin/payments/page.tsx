"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { paymentService } from "@/services/mock-service"
import { Payment } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

const statusVariant: Record<string, "success" | "warning" | "destructive" | "info"> = {
  completed: "success",
  pending: "warning",
  failed: "destructive",
  refunded: "info",
}

export default function AdminPaymentsPage() {
  const { t } = useTranslation()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    paymentService.getPayments().then((res) => {
      setPayments(res.data)
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <PageHeader title={t("dashboard.admin.payments.title")} description={t("dashboard.admin.payments.description")} />

      <DataTable
        columns={[
          { id: "organization", header: t("dashboard.admin.payments.organizationColumn"), cell: (p: Payment) => (
            <div>
              <p className="text-sm font-medium">{p.organizationName}</p>
              <p className="text-xs text-muted-foreground">{p.description}</p>
            </div>
          )},
          { id: "amount", header: t("dashboard.admin.payments.amountColumn"), cell: (p: Payment) => (
            <span className="text-sm font-medium">${p.amount.toFixed(2)} {p.currency}</span>
          )},
          { id: "method", header: "Method", cell: (p: Payment) => (
            <span className="text-sm capitalize">{p.method.replace(/_/g, " ")}</span>
          )},
          { id: "status", header: t("dashboard.admin.payments.statusColumn"), cell: (p: Payment) => (
            <Badge variant={statusVariant[p.status]} className="capitalize">{t(`dashboard.admin.payments.${p.status}`)}</Badge>
          )},
          { id: "date", header: t("dashboard.admin.payments.dateColumn"), cell: (p: Payment) => p.createdAt.toLocaleDateString() },
        ]}
        data={payments}
        isLoading={loading}
      />
    </div>
  )
}
