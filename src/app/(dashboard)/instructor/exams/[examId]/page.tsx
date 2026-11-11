"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { StatsCard } from "@/components/shared/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { examService, submissionService } from "@/services/mock-service"
import { Exam, ExamSubmission } from "@/types"
import { useTranslation } from "@/hooks/use-translation"
import {
  Eye,
  Pencil,
  FileText,
  Users,
  Clock,
  Target,
  CheckCircle2,
  ListChecks,
  AlertTriangle,
} from "lucide-react"

const statusVariant: Record<string, "default" | "success" | "warning" | "info" | "secondary" | "destructive"> = {
  DRAFT: "warning",
  SCHEDULED: "info",
  ACTIVE: "success",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  ARCHIVED: "secondary",
}

export default function InstructorExamDetailPage() {
  const { t, format } = useTranslation()
  const params = useParams()
  const examId = params.examId as string

  const [exam, setExam] = useState<Exam | null>(null)
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    Promise.all([examService.getExamById(examId), submissionService.getSubmissions({ examId })]).then(
      ([foundExam, submissionResult]) => {
        if (cancelled) return
        setExam(foundExam || null)
        setSubmissions(submissionResult.data)
        setLoading(false)
      }
    )

    return () => {
      cancelled = true
    }
  }, [examId])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64 max-w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (!exam) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-12 w-12 text-destructive" />}
        title={t("dashboard.instructor.examDetail.notFoundTitle")}
        description={t("dashboard.instructor.examDetail.notFoundDescription")}
        action={
          <Link href="/instructor/exams">
            <Button>{t("dashboard.instructor.examDetail.backToExams")}</Button>
          </Link>
        }
      />
    )
  }

  const graded = submissions.filter((s) => typeof s.percentage === "number")
  const averageScore = graded.length
    ? Math.round(graded.reduce((sum, s) => sum + (s.percentage || 0), 0) / graded.length)
    : exam.averageScore || 0
  const passRate = graded.length
    ? Math.round((graded.filter((s) => s.passed).length / graded.length) * 100)
    : 0

  return (
    <div>
      <Breadcrumb
        items={[
          { label: t("nav.exams"), href: "/instructor/exams" },
          { label: exam.title },
        ]}
      />

      <PageHeader title={exam.title} description={exam.description}>
        <Link href={`/instructor/exams/${exam.id}/preview`} className="flex-1 md:flex-none">
          <Button variant="outline" className="w-full gap-1 md:w-auto">
            <Eye className="h-4 w-4" /> {t("dashboard.instructor.examDetail.preview")}
          </Button>
        </Link>
        <Link href={`/instructor/exams/${exam.id}/edit`} className="flex-1 md:flex-none">
          <Button className="w-full gap-1 md:w-auto">
            <Pencil className="h-4 w-4" /> {t("common.edit")}
          </Button>
        </Link>
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Badge variant={statusVariant[exam.status]}>{exam.status}</Badge>
        <span className="text-sm text-muted-foreground">{exam.courseName}</span>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title={t("common.submissions")}
          value={format.number(submissions.length || exam.submissions)}
          icon={<Users className="h-4 w-4" />}
        />
        <StatsCard
          title={t("common.averageScore")}
          value={`${averageScore}%`}
          icon={<Target className="h-4 w-4" />}
        />
        <StatsCard title={t("common.passRate")} value={`${passRate}%`} icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatsCard
          title={t("common.questions")}
          value={format.number(exam.questions.length)}
          icon={<ListChecks className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        {/* Questions */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="text-lg">{t("dashboard.instructor.examDetail.questionsTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            {exam.questions.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-10 w-10" />}
                title={t("dashboard.instructor.examDetail.noQuestionsTitle")}
                description={t("dashboard.instructor.examDetail.noQuestionsDescription")}
              />
            ) : (
              <ol className="space-y-3">
                {exam.questions.map((question, i) => (
                  <li
                    key={question.id}
                    className="flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{question.title}</p>
                        {question.description && (
                          <p className="mt-1 text-xs text-muted-foreground">{question.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2 ps-9 sm:ps-0">
                      <Badge variant="secondary">{question.type.replace(/_/g, " ")}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {question.points} {t("common.points")}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        {/* Configuration summary */}
        <Card className="min-w-0 self-start">
          <CardHeader>
            <CardTitle className="text-lg">{t("dashboard.instructor.examDetail.detailsTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              {[
                { icon: Clock, label: t("common.duration"), value: `${exam.duration} ${t("common.minutes")}` },
                { icon: Target, label: t("common.passingScore"), value: `${exam.passingScore}%` },
                { icon: ListChecks, label: t("common.totalPoints"), value: String(exam.totalPoints) },
                {
                  icon: FileText,
                  label: t("dashboard.instructor.examDetail.maxAttempts"),
                  value: String(exam.maxAttempts),
                },
                {
                  icon: Users,
                  label: t("dashboard.instructor.examDetail.instructor"),
                  value: exam.instructorName,
                },
              ].map((row, i) => (
                <div key={i} className="flex items-start justify-between gap-4 border-b pb-3 last:border-0 last:pb-0">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <row.icon className="h-4 w-4 shrink-0" />
                    {row.label}
                  </dt>
                  <dd className="min-w-0 break-words text-end font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Submissions */}
      <Card className="mt-6 min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">{t("dashboard.instructor.examDetail.submissionsTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          {submissions.length === 0 ? (
            <EmptyState
              icon={<Users className="h-10 w-10" />}
              title={t("dashboard.instructor.examDetail.noSubmissionsTitle")}
              description={t("dashboard.instructor.examDetail.noSubmissionsDescription")}
            />
          ) : (
            <ul className="divide-y">
              {submissions.map((submission) => (
                <li key={submission.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{submission.studentName}</p>
                    <p className="text-xs text-muted-foreground">
                      {submission.submittedAt ? format.date(submission.submittedAt) : t("common.unanswered")}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-medium">
                      {typeof submission.percentage === "number" ? `${submission.percentage}%` : "--"}
                    </span>
                    <Badge variant={submission.passed ? "success" : "secondary"}>{submission.status}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
