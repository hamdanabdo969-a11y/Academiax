"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { examService } from "@/services/mock-service"
import { Exam, QuestionType } from "@/types"
import { useTranslation } from "@/hooks/use-translation"
import { AlertTriangle, CheckCircle2, Clock, Eye, ListChecks, Pencil, Target } from "lucide-react"

export default function InstructorExamPreviewPage() {
  const { t } = useTranslation()
  const params = useParams()
  const examId = params.examId as string

  const [exam, setExam] = useState<Exam | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    examService.getExamById(examId).then((found) => {
      if (cancelled) return
      setExam(found || null)
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [examId])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-96 w-full" />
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

  return (
    <div>
      <Breadcrumb
        items={[
          { label: t("nav.exams"), href: "/instructor/exams" },
          { label: exam.title, href: `/instructor/exams/${exam.id}` },
          { label: t("dashboard.instructor.examPreview.title") },
        ]}
      />

      <PageHeader
        title={t("dashboard.instructor.examPreview.title")}
        description={t("dashboard.instructor.examPreview.description")}
      >
        <Link href={`/instructor/exams/${exam.id}/edit`} className="flex-1 md:flex-none">
          <Button variant="outline" className="w-full gap-1 md:w-auto">
            <Pencil className="h-4 w-4" /> {t("common.edit")}
          </Button>
        </Link>
      </PageHeader>

      {/* Banner clarifying this is a read-only rehearsal, not a live attempt. */}
      <div className="mb-6 flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
        <Eye className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium">{t("dashboard.instructor.examPreview.bannerTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("dashboard.instructor.examPreview.bannerDescription")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        <Card className="mb-6">
          <CardHeader className="text-center">
            <Badge variant="secondary" className="mx-auto mb-2">{exam.status}</Badge>
            <CardTitle className="text-xl sm:text-2xl">{exam.title}</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">{exam.description}</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              {[
                { icon: Clock, label: t("common.duration"), value: `${exam.duration} ${t("common.minutes")}` },
                { icon: ListChecks, label: t("common.totalQuestions"), value: String(exam.questions.length) },
                { icon: Target, label: t("common.totalPoints"), value: String(exam.totalPoints) },
                { icon: CheckCircle2, label: t("common.passingScore"), value: `${exam.passingScore}%` },
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <item.icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </p>
                  <p className="font-medium">{item.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {exam.questions.map((question, index) => (
            <Card key={question.id}>
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">
                  {t("dashboard.instructor.examPreview.questionLabel", { number: index + 1 })}
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{question.type.replace(/_/g, " ")}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {question.points} {t("common.points")}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-medium">{question.title}</p>
                {question.description && (
                  <p className="text-sm text-muted-foreground">{question.description}</p>
                )}

                {question.options && question.options.length > 0 && (
                  <ul className="space-y-2">
                    {question.options.map((option) => (
                      <li
                        key={option.id}
                        className={`flex items-start gap-3 rounded-lg border p-3 text-sm ${
                          option.isCorrect ? "border-success/50 bg-success/5" : ""
                        }`}
                      >
                        <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border" />
                        <span className="min-w-0 flex-1">{option.text}</span>
                        {option.isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {(question.type === QuestionType.ESSAY || question.type === QuestionType.SHORT_ANSWER) && (
                  <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                    {t("dashboard.instructor.examPreview.freeTextPlaceholder")}
                  </div>
                )}

                {question.explanation && (
                  <div className="rounded-lg bg-muted p-3 text-sm">
                    <p className="font-medium">{t("dashboard.instructor.examPreview.explanation")}</p>
                    <p className="mt-1 text-muted-foreground">{question.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
