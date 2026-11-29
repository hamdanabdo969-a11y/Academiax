"use client"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Eye } from "lucide-react"
import { useEffect, useState } from "react"
import { certificateService } from "@/services"
import { Certificate } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

export default function InstructorCertificatesPage() {
  const { t, format } = useTranslation()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    certificateService
      .getCertificates({ pageSize: 100 })
      .then((res) => setCertificates(res.data))
      .catch(() => setCertificates([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <PageHeader title={t("dashboard.instructor.certificatesList.title")} description={t("dashboard.instructor.certificatesList.description")} />

      <DataTable
        columns={[
          { id: "student", header: t("dashboard.instructor.certificatesList.studentColumn"), accessorKey: "studentName" },
          { id: "course", header: t("dashboard.instructor.certificatesList.examColumn"), accessorKey: "courseName" },
          { id: "exam", header: t("dashboard.instructor.certificatesList.examColumn"), accessorKey: "examTitle" },
          { id: "grade", header: t("dashboard.instructor.certificatesList.gradeColumn"), cell: (c: Certificate) => <Badge variant={c.grade.startsWith("A") ? "success" : c.grade.startsWith("B") ? "info" : "warning"}>{c.grade}</Badge> },
          { id: "score", header: t("dashboard.instructor.certificatesList.gradeColumn"), cell: (c: Certificate) => `${c.score}%` },
          { id: "issued", header: t("dashboard.instructor.certificatesList.issuedColumn"), cell: (c: Certificate) => format.date(c.issuedAt) },
          { id: "actions", header: t("dashboard.instructor.certificatesList.actionsColumn"), cell: () => (
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
            </div>
          )},
        ]}
        data={certificates}
        isLoading={loading}
      />
    </div>
  )
}
