"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { examService } from "@/services/mock-service"
import { Exam, QuestionType } from "@/types"
import { Clock, Flag, ChevronLeft, ChevronRight, AlertTriangle, Play, LayoutGrid } from "lucide-react"
import { useExamStore } from "@/store/exam-store"
import { useTranslation } from "@/hooks/use-translation"

export default function ExamTakingPage() {
  const { t } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const [exam, setExam] = useState<Exam | null>(null)
  const [started, setStarted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [navigatorOpen, setNavigatorOpen] = useState(false)
  const { currentQuestionIndex, setCurrentQuestionIndex, answers, setAnswer, flaggedQuestions, toggleFlagQuestion, timeRemaining, setTimeRemaining } = useExamStore()

  useEffect(() => {
    examService.getExamById(params.examId as string).then((e) => {
      setExam(e || null)
      setLoading(false)
    })
  }, [params.examId])

  useEffect(() => {
    if (started && exam) {
      setTimeRemaining(exam.duration * 60)
    }
  }, [started, exam, setTimeRemaining])

  useEffect(() => {
    if (!timeRemaining || !started) return
    const timer = setInterval(() => {
      setTimeRemaining(Math.max(0, timeRemaining - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [timeRemaining, started, setTimeRemaining])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!exam) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-lg font-medium">{t("examTaking.start.examNotFound")}</p>
            <Button className="mt-4" onClick={() => router.back()}>{t("examTaking.start.goBack")}</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <Badge variant="success" className="mx-auto mb-2">{exam.status}</Badge>
            <CardTitle className="text-2xl">{exam.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-2">{exam.description}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-muted-foreground">{t("examTaking.start.duration")}</p>
                <p className="font-medium">{exam.duration} {t("common.minutes")}</p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground">{t("examTaking.start.totalQuestions")}</p>
                <p className="font-medium">{exam.questions.length}</p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground">{t("examTaking.start.totalPoints")}</p>
                <p className="font-medium">{exam.totalPoints}</p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground">{t("examTaking.start.passingScore")}</p>
                <p className="font-medium">{exam.passingScore}%</p>
              </div>
            </div>
            <Button size="xl" className="w-full gap-2" onClick={() => setStarted(true)}>
              <Play className="h-5 w-5" /> {t("examTaking.start.startExam")}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const question = exam.questions[currentQuestionIndex]
  const totalQuestions = exam.questions.length
  const answeredCount = Object.keys(answers).length
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  const submissionHref = `/exam-taking/${params.examId}/submission`

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top bar */}
      <div className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-medium">{exam.title}</h1>
            <p className="text-xs text-muted-foreground">
              {t("examTaking.taking.questionOf", {
                current: currentQuestionIndex + 1,
                total: totalQuestions,
              })}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <span
              className={`flex items-center gap-1 font-mono text-sm ${
                timeRemaining < 300 ? "animate-pulse text-destructive" : ""
              }`}
            >
              <Clock className="h-4 w-4 shrink-0" />
              <span className="dir-ltr">
                {minutes}:{seconds.toString().padStart(2, "0")}
              </span>
            </span>
            {/* Below lg the navigator has no sidebar to live in, so it opens
                from here instead of being unreachable. */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setNavigatorOpen((open) => !open)}
              aria-expanded={navigatorOpen}
              aria-label={t("examTaking.taking.jumpToQuestion")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.push(submissionHref)}>
              {t("examTaking.taking.submit")}
            </Button>
          </div>
        </div>
        <Progress value={progress} className="h-1 rounded-none" />

        {/* Mobile question navigator */}
        {navigatorOpen && (
          <div className="border-t bg-background p-4 lg:hidden">
            <QuestionGrid
              questions={exam.questions}
              answers={answers}
              flaggedQuestions={flaggedQuestions}
              currentQuestionIndex={currentQuestionIndex}
              onSelect={(idx) => {
                setCurrentQuestionIndex(idx)
                setNavigatorOpen(false)
              }}
            />
            <NavigatorLegend t={t} />
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Question area */}
        <div className="min-w-0">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge>{question?.type.replace(/_/g, " ")}</Badge>
                <span className="text-sm text-muted-foreground">{question?.points} {t("examTaking.taking.points")}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => question && toggleFlagQuestion(question.id)}
                className={flaggedQuestions.includes(question?.id || "") ? "text-warning" : ""}
              >
                <Flag className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-lg font-medium">{question?.title}</p>
              {question?.description && <p className="text-sm text-muted-foreground">{question.description}</p>}

              {question?.type === QuestionType.SINGLE_CHOICE && question?.options && (
                <div className="space-y-3">
                  {question.options.map((opt) => (
                    <label key={opt.id} className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-colors">
                      <input
                        type="radio"
                        name={`q-${question.id}`}
                        className="h-4 w-4 accent-primary"
                        checked={answers[question.id] === opt.id}
                        onChange={() => setAnswer(question.id, opt.id)}
                      />
                      <span className="text-sm">{opt.text}</span>
                    </label>
                  ))}
                </div>
              )}

              {question?.type === QuestionType.MULTIPLE_CHOICE && question?.options && (
                <div className="space-y-3">
                  {question.options.map((opt) => (
                    <label key={opt.id} className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-colors">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-primary"
                        checked={(answers[question.id] as string[])?.includes(opt.id) || false}
                        onChange={() => {
                          const current = (answers[question.id] as string[]) || []
                          const updated = current.includes(opt.id) ? current.filter((id) => id !== opt.id) : [...current, opt.id]
                          setAnswer(question.id, updated)
                        }}
                      />
                      <span className="text-sm">{opt.text}</span>
                    </label>
                  ))}
                </div>
              )}

              {question?.type === QuestionType.TRUE_FALSE && question?.options && (
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                  {question.options.map((opt) => (
                    <label key={opt.id} className="flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border cursor-pointer hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-colors">
                      <input
                        type="radio"
                        name={`q-${question.id}`}
                        className="h-4 w-4 accent-primary"
                        checked={answers[question.id] === opt.id}
                        onChange={() => setAnswer(question.id, opt.id)}
                      />
                      <span className="font-medium">{opt.text}</span>
                    </label>
                  ))}
                </div>
              )}

              {question?.type === QuestionType.ESSAY && (
                <Textarea
                  className="w-full min-h-[200px] p-4 rounded-lg border bg-background resize-y"
                  placeholder={t("examTaking.taking.essayPlaceholder")}
                  value={(answers[question.id] as string) || ""}
                  onChange={(e) => setAnswer(question.id, e.target.value)}
                />
              )}

              {question?.type === QuestionType.SHORT_ANSWER && (
                <Input
                  className="w-full p-3 rounded-lg border bg-background"
                  placeholder={t("examTaking.taking.shortAnswerPlaceholder")}
                  value={(answers[question.id] as string) || ""}
                  onChange={(e) => setAnswer(question.id, e.target.value)}
                />
              )}
            </CardContent>
          </Card>

          <div className="mt-4 flex items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" /> {t("examTaking.taking.previous")}
            </Button>
            {currentQuestionIndex < totalQuestions - 1 ? (
              <Button onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)} className="gap-1">
                {t("examTaking.taking.next")} <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
              </Button>
            ) : (
              <Button onClick={() => router.push(submissionHref)}>
                {t("examTaking.taking.reviewAndSubmit")}
              </Button>
            )}
          </div>
        </div>

        {/* Question navigator (desktop) */}
        <div className="hidden lg:block">
          <Card className="sticky top-24">
            <CardHeader><CardTitle className="text-base">{t("examTaking.taking.questionNavigator")}</CardTitle></CardHeader>
            <CardContent>
              <QuestionGrid
                questions={exam.questions}
                answers={answers}
                flaggedQuestions={flaggedQuestions}
                currentQuestionIndex={currentQuestionIndex}
                onSelect={setCurrentQuestionIndex}
              />
              <NavigatorLegend t={t} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

/**
 * Numbered jump grid, shared by the desktop sidebar and the mobile panel so the
 * two can never show different state. `auto-fill` lets it use however many
 * columns the available width allows.
 */
function QuestionGrid({
  questions,
  answers,
  flaggedQuestions,
  currentQuestionIndex,
  onSelect,
}: {
  questions: { id: string }[]
  answers: Record<string, unknown>
  flaggedQuestions: string[]
  currentQuestionIndex: number
  onSelect: (index: number) => void
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-2">
      {questions.map((q, idx) => {
        const isAnswered = !!answers[q.id]
        const isFlagged = flaggedQuestions.includes(q.id)
        const isCurrent = idx === currentQuestionIndex

        return (
          <button
            key={q.id}
            onClick={() => onSelect(idx)}
            aria-current={isCurrent ? "true" : undefined}
            className={`h-9 rounded-lg text-xs font-medium transition-colors ${
              isCurrent
                ? "ring-2 ring-primary ring-offset-2"
                : isAnswered && isFlagged
                  ? "bg-warning/15 text-warning"
                  : isAnswered
                    ? "bg-primary/10 text-primary"
                    : isFlagged
                      ? "bg-warning/10 text-warning/80"
                      : "bg-muted text-muted-foreground"
            }`}
          >
            {idx + 1}
          </button>
        )
      })}
    </div>
  )
}

function NavigatorLegend({ t }: { t: (key: string) => string }) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs lg:flex-col lg:gap-2">
      <div className="flex items-center gap-2"><div className="h-3 w-3 shrink-0 rounded bg-primary/10" /> {t("examTaking.taking.answered")}</div>
      <div className="flex items-center gap-2"><div className="h-3 w-3 shrink-0 rounded bg-muted" /> {t("examTaking.taking.unanswered")}</div>
      <div className="flex items-center gap-2"><div className="h-3 w-3 shrink-0 rounded bg-warning/15" /> {t("examTaking.taking.flagged")}</div>
    </div>
  )
}
