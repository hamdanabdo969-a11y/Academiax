"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, ChevronLeft, Plus, GripVertical, X, Save, Eye } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/hooks/use-translation"

/**
 * Keyed off the locale bundle's `examsNew.questionTypes` map, which is indexed
 * by the enum value itself — the previous camelCase paths matched nothing and
 * rendered untranslated placeholder text in the dropdown.
 */
const QUESTION_TYPE_VALUES = [
  "MULTIPLE_CHOICE",
  "SINGLE_CHOICE",
  "TRUE_FALSE",
  "ESSAY",
  "SHORT_ANSWER",
  "MATCHING",
  "ORDERING",
  "FILL_IN_BLANK",
  "CODING",
] as const

/** A question while it is being written in the wizard. */
interface DraftQuestion {
  id: string
  type: string
  title: string
  points: number
  options: { id: string; text: string; isCorrect: boolean }[]
}

const typeLabelKey = (value: string) => `dashboard.instructor.examsNew.questionTypes.${value}`

export default function NewExamPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const [step, setStep] = useState(1)
  const [questions, setQuestions] = useState<DraftQuestion[]>([])

  const addQuestion = (type: string) => {
    setQuestions([...questions, { id: `q-${Date.now()}`, type, title: "", points: 5, options: type === "TRUE_FALSE" ? [
      { id: `opt-${Date.now()}-1`, text: "True", isCorrect: false },
      { id: `opt-${Date.now()}-2`, text: "False", isCorrect: false },
    ] : [] }])
  }

  const removeQuestion = (id: string) => setQuestions(questions.filter((q) => q.id !== id))

  return (
    <div className="max-w-4xl">
      <PageHeader title={t("dashboard.instructor.examsNew.title")} description={t("dashboard.instructor.examsNew.description")} />

      {/* Step indicator */}
      <div className="mb-8 flex flex-wrap items-center gap-x-2 gap-y-3">
        {["dashboard.instructor.examsNew.stepBasic", "dashboard.instructor.examsNew.stepQuestions", "dashboard.instructor.examsNew.stepSettings", "dashboard.instructor.examsNew.stepReview"].map((key, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium ${step >= i + 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {i + 1}
            </div>
            <span className={`hidden text-sm sm:inline ${step >= i + 1 ? "font-medium text-foreground" : "text-muted-foreground"}`}>{t(key)}</span>
            {i < 3 && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:-scale-x-100" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>{t("dashboard.instructor.examsNew.basicInfo")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t("dashboard.instructor.examsNew.examTitle")}</Label>
                <Input id="title" placeholder={t("dashboard.instructor.examsNew.examTitlePlaceholder")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t("common.description")}</Label>
                <Textarea id="description" placeholder={t("dashboard.instructor.examsNew.descriptionPlaceholder")} rows={3} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="course">{t("dashboard.instructor.examsNew.course")}</Label>
                  <Select id="course" options={[
                    { value: "course-1", label: "Introduction to Computer Science" },
                    { value: "course-2", label: "Advanced Mathematics" },
                    { value: "course-3", label: "Web Development Bootcamp" },
                  ]} placeholder={t("dashboard.instructor.examsNew.selectCourse")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">{t("dashboard.instructor.examsNew.durationMinutes")}</Label>
                  <Input id="duration" type="number" placeholder={t("dashboard.instructor.examsNew.durationPlaceholder")} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="passingScore">{t("dashboard.instructor.examsNew.passingScore")}</Label>
                  <Input id="passingScore" type="number" placeholder={t("dashboard.instructor.examsNew.passingScorePlaceholder")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxAttempts">{t("dashboard.instructor.examsNew.maxAttempts")}</Label>
                  <Input id="maxAttempts" type="number" placeholder={t("dashboard.instructor.examsNew.maxAttemptsPlaceholder")} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          {/* Stacked on phones so the "add question" select keeps a usable width. */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold">{t("dashboard.instructor.examsNew.questionsTitle")} ({questions.length})</h2>
            <div className="w-full sm:w-64">
              <Select
                options={QUESTION_TYPE_VALUES.map((value) => ({ value, label: t(typeLabelKey(value)) }))}
                placeholder={t("dashboard.instructor.examsNew.addQuestion")}
                aria-label={t("dashboard.instructor.examsNew.addQuestion")}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { if (e.target.value) { addQuestion(e.target.value); e.target.value = "" } }}
              />
            </div>
          </div>

          {questions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">{t("dashboard.instructor.examsNew.noQuestions")}</p>
              </CardContent>
            </Card>
          ) : (
            questions.map((q, idx) => (
              <Card key={q.id}>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <GripVertical className="h-4 w-4 shrink-0 cursor-move text-muted-foreground" />
                    <Badge variant="secondary">Q{idx + 1}</Badge>
                    <span className="truncate text-sm font-medium">{t(typeLabelKey(q.type))}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Input
                      type="number"
                      defaultValue={q.points}
                      className="h-8 w-20 text-sm"
                      aria-label={t("common.points")}
                      placeholder={t("common.points")}
                    />
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeQuestion(q.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input placeholder={t("dashboard.instructor.examsNew.questionTitlePlaceholder")} defaultValue={q.title} />
                  {q.type === "TRUE_FALSE" && (
                    <div className="flex gap-4">
                      {q.options.map((opt) => (
                        <label key={opt.id} className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" name={`correct-${q.id}`} className="h-4 w-4" />
                          <span className="text-sm">{opt.text}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === "MULTIPLE_CHOICE" && (
                    <div className="space-y-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input type="checkbox" className="h-4 w-4" />
                          <Input placeholder={t("dashboard.instructor.examsNew.optionPrefix") + ` ${i}`} className="flex-1" />
                        </div>
                      ))}
                    </div>
                  )}
                  {q.type === "ESSAY" && (
                    <Textarea placeholder={t("examTaking.taking.essayPlaceholder")} rows={3} />
                  )}
                  {q.type === "SHORT_ANSWER" && (
                    <Input placeholder={t("dashboard.instructor.examsNew.correctAnswerPlaceholder")} />
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>{t("dashboard.instructor.examsNew.examSettings")}</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{t("dashboard.instructor.examsNew.shuffleQuestions")}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.instructor.examsNew.shuffleQuestionsDesc")}</p>
                </div>
                <Switch />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{t("dashboard.instructor.examsNew.showResultsImmediately")}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.instructor.examsNew.showResultsImmediatelyDesc")}</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{t("dashboard.instructor.examsNew.restrictToSpecificStudents")}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.instructor.examsNew.restrictToSpecificStudentsDesc")}</p>
                </div>
                <Switch />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>{t("dashboard.instructor.examsNew.schedule")}</Label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs">{t("dashboard.instructor.examsNew.startDate")}</Label>
                    <Input type="datetime-local" />
                  </div>
                  <div>
                    <Label className="text-xs">{t("dashboard.instructor.examsNew.endDate")}</Label>
                    <Input type="datetime-local" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>{t("dashboard.instructor.examsNew.titleLabel")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.titleLabel")}</p>
                  <p className="text-sm font-medium">CS101 Midterm Examination</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.durationLabel")}</p>
                  <p className="text-sm font-medium">120 minutes</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.questionsLabel")}</p>
                  <p className="text-sm font-medium">{questions.length} {t("dashboard.instructor.examsNew.questionsSuffix")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.totalPointsLabel")}</p>
                  <p className="text-sm font-medium">{questions.reduce((sum, q) => sum + Number(q.points || 0), 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="outline" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1} className="gap-1">
          <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" /> {t("dashboard.instructor.examsNew.previous")}
        </Button>
        <div className="flex gap-2">
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)} className="gap-1">
              {t("dashboard.instructor.examsNew.next")} <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
            </Button>
          ) : (
            <Button onClick={() => router.push("/instructor/exams")} className="gap-1">
              <Save className="h-4 w-4" /> {t("dashboard.instructor.examsNew.createExam")}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
