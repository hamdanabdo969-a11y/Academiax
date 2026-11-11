"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "@/hooks/use-translation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, Clock, Calendar, AlertCircle, CheckCircle2, Play } from "lucide-react"
import { examService } from "@/services"
import { Exam } from "@/types"
import Link from "next/link"

export default function StudentExamsPage() {
  const { t } = useTranslation()
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    examService
      .getExams({ pageSize: 50 })
      .then((res) => setExams(res.data))
      .catch(() => setExams([]))
      .finally(() => setLoading(false))
  }, [])

  const available = exams.filter((e) => e.status === "ACTIVE" || e.status === "SCHEDULED")
  const completed = exams.filter((e) => e.status === "COMPLETED")

  return (
    <div>
      <PageHeader title={t("dashboard.student.exams.title")} description={t("dashboard.student.exams.description")} />

      <h2 className="text-lg font-semibold mb-4">{t("dashboard.student.exams.availableExams")}</h2>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {available.map((exam) => (
          <Card key={exam.id} className="hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <Badge variant={exam.status === "ACTIVE" ? "success" : "warning"} className="mb-2">{exam.status}</Badge>
                  <CardTitle className="text-base">{exam.title}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">{exam.courseName}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3 shrink-0" /> {exam.duration} {t("common.minutes")}</span>
                <span className="flex items-center gap-1"><FileText className="h-3 w-3 shrink-0" /> {exam.totalPoints} {t("common.points")}</span>
                <span className="flex items-center gap-1"><AlertCircle className="h-3 w-3 shrink-0" /> {t("common.passingScore")}: {exam.passingScore}%</span>
              </div>
              <Link href={`/exam-taking/${exam.id}`}>
                  <Button size="sm" className="w-full gap-1"><Play className="h-3 w-3" /> {t("dashboard.student.exams.startExam")}</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-4">{t("dashboard.student.exams.completedExams")}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {completed.map((exam) => (
          <Card key={exam.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <Badge variant="info" className="mb-2">{t("dashboard.student.exams.completed")}</Badge>
                  <CardTitle className="text-base">{exam.title}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">{exam.courseName}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl font-bold text-success">{exam.averageScore || 0}%</span>
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <Link href={`/exam-taking/${exam.id}/results`}>
                  <Button variant="outline" size="sm" className="w-full">{t("dashboard.student.exams.viewResults")}</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
