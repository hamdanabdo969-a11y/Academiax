"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "@/hooks/use-translation"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Eye, Pencil } from "lucide-react"
import { examService } from "@/services/mock-service"
import { Exam, ExamStatus } from "@/types"
import Link from "next/link"

const statusVariant: Record<string, "default" | "success" | "warning" | "info" | "secondary" | "destructive"> = {
  DRAFT: "warning",
  SCHEDULED: "info",
  ACTIVE: "success",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  ARCHIVED: "secondary",
}

export default function InstructorExamsPage() {
  const { t } = useTranslation()
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    examService.getExams().then((res) => {
      setExams(res.data)
      setLoading(false)
    })
  }, [])

  const filtered = exams.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <PageHeader title={t("dashboard.instructor.examsList.title")} description={t("dashboard.instructor.examsList.description")}>
        <Link href="/instructor/exams/new">
          <Button className="gap-1"><Plus className="h-4 w-4" /> {t("dashboard.instructor.examsList.newExam")}</Button>
        </Link>
      </PageHeader>

      <DataTable
        columns={[
          { id: "title", header: t("dashboard.instructor.examsList.titleColumn"), accessorKey: "title", sortable: true },
          { id: "course", header: t("dashboard.instructor.examsList.courseColumn"), cell: (e: Exam) => e.courseName },
          { id: "questions", header: t("dashboard.instructor.examsList.questionsColumn"), cell: (e: Exam) => e.questions?.length || 0 },
          { id: "duration", header: t("dashboard.instructor.examsList.durationColumn"), cell: (e: Exam) => `${e.duration} ${t("common.minutes")}` },
          { id: "submissions", header: t("dashboard.instructor.examsList.submissionsColumn"), accessorKey: "submissions" },
          { id: "status", header: t("dashboard.instructor.examsList.statusColumn"), cell: (e: Exam) => <Badge variant={statusVariant[e.status]}>{e.status}</Badge> },
          { id: "actions", header: "", cell: (e: Exam) => (
            <div className="flex gap-1">
              <Link href={`/instructor/exams/${e.id}/preview`}>
                <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
              </Link>
              <Link href={`/instructor/exams/${e.id}/edit`}>
                <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-4 w-4" /></Button>
              </Link>
            </div>
          )},
        ]}
        data={filtered}
        isLoading={loading}
        searchable
        searchValue={search}
        onSearchChange={setSearch}
      />
    </div>
  )
}
