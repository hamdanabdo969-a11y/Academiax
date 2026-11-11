"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { PageHeader } from "@/components/shared/page-header"
import { StatsCard } from "@/components/shared/stats-card"
import { DataTable } from "@/components/ui/data-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { examService, submissionService } from "@/services/mock-service"
import { Exam, ExamSubmission, SubmissionStatus } from "@/types"
import { useTranslation } from "@/hooks/use-translation"
import { AlertTriangle, CheckCircle2, Target, Users } from "lucide-react"

/** Fixed buckets for the score distribution bar chart. */
const BANDS = [
  { label: "0–49", min: 0, max: 49 },
  { label: "50–59", min: 50, max: 59 },
  { label: "60–69", min: 60, max: 69 },
  { label: "70–79", min: 70, max: 79 },
  { label: "80–89", min: 80, max: 89 },
  { label: "90–100", min: 90, max: 100 },
]

export default function InstructorExamResultsPage() {
  const { t, format } = useTranslation()
  const params = useParams()
  const examId = params.examId as string

  const [exam, setExam] = useState<Exam | null>(null)
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    let cancelled = false

    Promise.all([examService.getExamById(examId), submissionService.getSubmissions({ examId })]).then(
      ([foundExam, result]) => {
        if (cancelled) return
        setExam(foundExam || null)
        setSubmissions(result.data)
        setLoading(false)
      }
    )

    return () => {
      cancelled = true
    }
  }, [examId])

  const graded = useMemo(
    () => submissions.filter((s) => typeof s.percentage === "number"),
    [submissions]
  )

  const distribution = useMemo(() => {
    const counts = BANDS.map((band) => ({
      ...band,
      count: graded.filter((s) => (s.percentage || 0) >= band.min && (s.percentage || 0) <= band.max).length,
    }))
    const peak = Math.max(1, ...counts.map((c) => c.count))
    return { counts, peak }
  }, [graded])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return submissions
    return submissions.filter((s) => s.studentName.toLowerCase().includes(q))
  }, [submissions, search])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64 max-w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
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

  const averageScore = graded.length
    ? Math.round(graded.reduce((sum, s) => sum + (s.percentage || 0), 0) / graded.length)
    : 0
  const passRate = graded.length
    ? Math.round((graded.filter((s) => s.passed).length / graded.length) * 100)
    : 0
  const highest = graded.length ? Math.max(...graded.map((s) => s.percentage || 0)) : 0

  return (
    <div>
      <Breadcrumb
        items={[
          { label: t("nav.exams"), href: "/instructor/exams" },
          { label: exam.title, href: `/instructor/exams/${exam.id}` },
          { label: t("nav.results") },
        ]}
      />

      <PageHeader
        title={t("dashboard.instructor.examResults.title")}
        description={exam.title}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title={t("common.submissions")}
          value={format.number(submissions.length)}
          icon={<Users className="h-4 w-4" />}
        />
        <StatsCard title={t("common.averageScore")} value={`${averageScore}%`} icon={<Target className="h-4 w-4" />} />
        <StatsCard title={t("common.passRate")} value={`${passRate}%`} icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatsCard
          title={t("dashboard.instructor.examResults.highestScore")}
          value={`${highest}%`}
          icon={<Target className="h-4 w-4" />}
        />
      </div>

      {graded.length > 0 && (
        <Card className="mb-6 min-w-0">
          <CardHeader>
            <CardTitle className="text-lg">{t("dashboard.instructor.examResults.distributionTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* A plain CSS bar chart: it reflows at any width and needs no
                charting library or fixed pixel canvas. */}
            <div className="flex h-48 items-end gap-2 sm:gap-4">
              {distribution.counts.map((band) => (
                <div key={band.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">{band.count}</span>
                  <div
                    className="w-full rounded-t bg-primary/70 transition-all"
                    style={{ height: `${Math.max(4, (band.count / distribution.peak) * 100)}%` }}
                  />
                  <span className="dir-ltr truncate text-[10px] text-muted-foreground sm:text-xs">
                    {band.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <DataTable
        columns={[
          {
            id: "student",
            header: t("common.studentName"),
            cell: (s: ExamSubmission) => (
              <div className="flex items-center gap-2">
                <Avatar alt={s.studentName} fallback={s.studentName.charAt(0)} size="sm" />
                <span className="text-sm font-medium">{s.studentName}</span>
              </div>
            ),
          },
          {
            id: "score",
            header: t("common.score"),
            cell: (s: ExamSubmission) =>
              typeof s.percentage === "number" ? (
                <span
                  className={`text-sm font-medium ${
                    s.percentage >= exam.passingScore ? "text-success" : "text-destructive"
                  }`}
                >
                  {s.percentage}%
                </span>
              ) : (
                <span className="text-sm text-muted-foreground">--</span>
              ),
          },
          {
            id: "status",
            header: t("common.status"),
            cell: (s: ExamSubmission) => (
              <Badge
                variant={
                  s.status === SubmissionStatus.GRADED
                    ? "success"
                    : s.status === SubmissionStatus.SUBMITTED
                      ? "info"
                      : s.status === SubmissionStatus.IN_PROGRESS
                        ? "warning"
                        : "secondary"
                }
              >
                {s.status.replace(/_/g, " ")}
              </Badge>
            ),
          },
          {
            id: "submitted",
            header: t("common.submitted"),
            cell: (s: ExamSubmission) => (
              <span className="whitespace-nowrap text-sm">
                {s.submittedAt ? format.date(s.submittedAt) : "--"}
              </span>
            ),
          },
        ]}
        data={filtered}
        searchable
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("common.search")}
        emptyTitle={t("dashboard.instructor.examDetail.noSubmissionsTitle")}
        emptyDescription={t("dashboard.instructor.examDetail.noSubmissionsDescription")}
      />
    </div>
  )
}
