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

const questionTypes = [
  { value: "MULTIPLE_CHOICE", label: "dashboard.instructor.examsNew.questionType.multipleChoice" },
  { value: "SINGLE_CHOICE", label: "dashboard.instructor.examsNew.questionType.singleChoice" },
  { value: "TRUE_FALSE", label: "dashboard.instructor.examsNew.questionType.trueFalse" },
  { value: "ESSAY", label: "dashboard.instructor.examsNew.questionType.essay" },
  { value: "SHORT_ANSWER", label: "dashboard.instructor.examsNew.questionType.shortAnswer" },
  { value: "MATCHING", label: "dashboard.instructor.examsNew.questionType.matching" },
  { value: "ORDERING", label: "dashboard.instructor.examsNew.questionType.ordering" },
  { value: "FILL_IN_BLANK", label: "dashboard.instructor.examsNew.questionType.fillInBlank" },
  { value: "CODING", label: "dashboard.instructor.examsNew.questionType.coding" },
]

export default function NewExamPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const [step, setStep] = useState(1)
  const [questions, setQuestions] = useState<any[]>([])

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
      <div className="flex items-center gap-2 mb-8">
        {["dashboard.instructor.examsNew.stepBasicDetails", "dashboard.instructor.examsNew.stepQuestions", "dashboard.instructor.examsNew.stepSettings", "dashboard.instructor.examsNew.stepReview"].map((key, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`flex items-center justify-center h-8 w-8 rounded-full text-sm font-medium ${step >= i + 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {i + 1}
            </div>
            <span className={`text-sm hidden sm:inline ${step >= i + 1 ? "text-foreground font-medium" : "text-muted-foreground"}`}>{t(key)}</span>
            {i < 3 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>{t("dashboard.instructor.examsNew.basicInformation")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t("dashboard.instructor.examsNew.examTitle")}</Label>
                <Input id="title" placeholder={t("dashboard.instructor.examsNew.examTitlePlaceholder")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t("dashboard.instructor.examsNew.descriptionLabel")}</Label>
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
                  <Label htmlFor="duration">{t("dashboard.instructor.examsNew.duration")}</Label>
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
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t("dashboard.instructor.examsNew.questions")} ({questions.length})</h2>
            <Select
              options={questionTypes.map(qt => ({ value: qt.value, label: t(qt.label) }))}
              placeholder={t("dashboard.instructor.examsNew.addQuestion")}
              onChange={(e: any) => { if (e.target.value) { addQuestion(e.target.value); e.target.value = "" } }}
            />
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
                <CardHeader className="flex flex-row items-center justify-between py-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                    <Badge variant="secondary">Q{idx + 1}</Badge>
                    <span className="text-sm font-medium">{q.type.replace(/_/g, " ")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input type="number" defaultValue={q.points} className="w-16 h-8 text-sm" placeholder={t("dashboard.instructor.examsNew.points")} />
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeQuestion(q.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input placeholder={t("dashboard.instructor.examsNew.questionTitlePlaceholder")} defaultValue={q.title} />
                  {q.type === "TRUE_FALSE" && (
                    <div className="flex gap-4">
                      {q.options.map((opt: any) => (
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
                    <Textarea placeholder={t("dashboard.instructor.examsNew.essayPlaceholder")} rows={3} />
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
                  <p className="text-sm font-medium">{t("dashboard.instructor.examsNew.showResults")}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.instructor.examsNew.showResultsDesc")}</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{t("dashboard.instructor.examsNew.restrictStudents")}</p>
                  <p className="text-xs text-muted-foreground">{t("dashboard.instructor.examsNew.restrictStudentsDesc")}</p>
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
            <CardHeader><CardTitle>{t("dashboard.instructor.examsNew.reviewExam")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.reviewTitle")}</p>
                  <p className="text-sm font-medium">CS101 Midterm Examination</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.reviewDuration")}</p>
                  <p className="text-sm font-medium">120 minutes</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.reviewQuestions")}</p>
                  <p className="text-sm font-medium">{questions.length} {t("dashboard.instructor.examsNew.questionsSuffix")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("dashboard.instructor.examsNew.totalPoints")}</p>
                  <p className="text-sm font-medium">{questions.reduce((sum: number, q: any) => sum + Number(q.points || 0), 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex items-center justify-between mt-8">
        <Button variant="outline" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1} className="gap-1">
          <ChevronLeft className="h-4 w-4" /> {t("dashboard.instructor.examsNew.previous")}
        </Button>
        <div className="flex gap-2">
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)} className="gap-1">
              {t("dashboard.instructor.examsNew.next")} <ChevronRight className="h-4 w-4" />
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
