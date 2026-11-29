"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Eye, Download } from "lucide-react"
import { submissionService } from "@/services"
import { ExamSubmission, SubmissionStatus } from "@/types"
import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"

export default function ResultsPage() {
  const { t, format } = useTranslation()
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    submissionService.getSubmissions().then((res) => {
      setSubmissions(res.data)
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <PageHeader title={t("dashboard.instructor.resultsList.title")} description={t("dashboard.instructor.resultsList.description")} />

      <DataTable
        columns={[
          { id: "student", header: t("dashboard.instructor.resultsList.studentColumn"), cell: (s: ExamSubmission) => (
            <div className="flex items-center gap-2">
              <Avatar alt={s.studentName} fallback={s.studentName.charAt(0)} size="sm" />
              <span className="text-sm font-medium">{s.studentName}</span>
            </div>
          )},
          { id: "exam", header: t("dashboard.instructor.resultsList.examColumn"), cell: (s: ExamSubmission) => (
            <div>
              <p className="text-sm">{s.examTitle}</p>
              <p className="text-xs text-muted-foreground">{s.courseName}</p>
            </div>
          )},
          { id: "score", header: t("dashboard.instructor.resultsList.scoreColumn"), cell: (s: ExamSubmission) => (
            s.percentage !== undefined ? (
              <span className={`text-sm font-medium ${s.percentage >= 70 ? "text-success" : "text-destructive"}`}>
                {s.percentage}%
              </span>
            ) : <span className="text-sm text-muted-foreground">-</span>
          )},
          { id: "status", header: t("dashboard.instructor.resultsList.statusColumn"), cell: (s: ExamSubmission) => (
            <Badge variant={s.status === SubmissionStatus.GRADED ? "success" : s.status === SubmissionStatus.SUBMITTED ? "info" : s.status === SubmissionStatus.IN_PROGRESS ? "warning" : "secondary"}>
              {s.status.replace(/_/g, " ")}
            </Badge>
          )},
          { id: "submitted", header: t("dashboard.instructor.resultsList.submittedColumn"), cell: (s: ExamSubmission) => (
            <span className="text-sm">{(s.submittedAt && format.date(s.submittedAt)) || "-"}</span>
          )},
          { id: "actions", header: "", cell: (s: ExamSubmission) => (
            <div className="flex gap-1">
              <Link href={`/instructor/exams/${s.examId}/results`}>
                <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
              </Link>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
            </div>
          )},
        ]}
        data={submissions}
        isLoading={loading}
      />
    </div>
  )
}
