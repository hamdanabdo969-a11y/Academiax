"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { examService } from "@/services/mock-service"
import { Exam } from "@/types"
import { EXAM_STATUS } from "@/constants"
import { useTranslation } from "@/hooks/use-translation"
import { AlertTriangle, Eye, Save } from "lucide-react"

export default function InstructorExamEditPage() {
  const { t } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const examId = params.examId as string

  const [exam, setExam] = useState<Exam | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "",
    duration: 60,
    passingScore: 60,
    maxAttempts: 1,
    shuffleQuestions: false,
    showResults: true,
  })

  useEffect(() => {
    let cancelled = false

    examService.getExamById(examId).then((found) => {
      if (cancelled) return

      setExam(found || null)
      if (found) {
        setForm({
          title: found.title,
          description: found.description,
          status: found.status,
          duration: found.duration,
          passingScore: found.passingScore,
          maxAttempts: found.maxAttempts,
          shuffleQuestions: found.shuffleQuestions,
          showResults: found.showResults,
        })
      }
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [examId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    // The backend is mocked, so this simulates the round trip and reports the
    // result the same way a real save would.
    await new Promise((resolve) => setTimeout(resolve, 600))

    setSaving(false)
    toast.success(t("dashboard.instructor.examEdit.saved"))
    router.push(`/instructor/exams/${examId}`)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64 max-w-full" />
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

  const statusOptions = Object.values(EXAM_STATUS).map((value) => ({
    value,
    label: value.charAt(0) + value.slice(1).toLowerCase(),
  }))

  return (
    <div>
      <Breadcrumb
        items={[
          { label: t("nav.exams"), href: "/instructor/exams" },
          { label: exam.title, href: `/instructor/exams/${exam.id}` },
          { label: t("common.edit") },
        ]}
      />

      <PageHeader
        title={t("dashboard.instructor.examEdit.title")}
        description={t("dashboard.instructor.examEdit.description")}
      >
        <Link href={`/instructor/exams/${exam.id}/preview`} className="flex-1 md:flex-none">
          <Button variant="outline" className="w-full gap-1 md:w-auto">
            <Eye className="h-4 w-4" /> {t("dashboard.instructor.examDetail.preview")}
          </Button>
        </Link>
      </PageHeader>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("dashboard.instructor.examEdit.basicsTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t("common.title")}</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t("common.description")}</Label>
                <Textarea
                  id="description"
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">{t("common.status")}</Label>
                <Select
                  id="status"
                  options={statusOptions}
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("dashboard.instructor.examEdit.rulesTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="duration">{t("common.duration")}</Label>
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passingScore">{t("common.passingScore")}</Label>
                  <Input
                    id="passingScore"
                    type="number"
                    min={0}
                    max={100}
                    value={form.passingScore}
                    onChange={(e) => setForm({ ...form, passingScore: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxAttempts">{t("dashboard.instructor.examDetail.maxAttempts")}</Label>
                  <Input
                    id="maxAttempts"
                    type="number"
                    min={1}
                    value={form.maxAttempts}
                    onChange={(e) => setForm({ ...form, maxAttempts: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <Switch
                  id="shuffleQuestions"
                  label={t("dashboard.instructor.examEdit.shuffleQuestions")}
                  checked={form.shuffleQuestions}
                  onChange={(e) => setForm({ ...form, shuffleQuestions: e.target.checked })}
                />
                <Switch
                  id="showResults"
                  label={t("dashboard.instructor.examEdit.showResults")}
                  checked={form.showResults}
                  onChange={(e) => setForm({ ...form, showResults: e.target.checked })}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="text-lg">{t("dashboard.instructor.examEdit.summaryTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{t("common.courseName")}</span>
                <span className="min-w-0 truncate font-medium">{exam.courseName}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{t("common.questions")}</span>
                <span className="font-medium">{exam.questions.length}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{t("common.totalPoints")}</span>
                <span className="font-medium">{exam.totalPoints}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{t("common.status")}</span>
                <Badge variant="secondary">{form.status}</Badge>
              </div>

              <div className="flex flex-col gap-2 border-t pt-4">
                <Button type="submit" className="w-full gap-2" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? t("common.loading") : t("common.saveChanges")}
                </Button>
                <Link href={`/instructor/exams/${exam.id}`} className="w-full">
                  <Button type="button" variant="outline" className="w-full">
                    {t("common.cancel")}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}
