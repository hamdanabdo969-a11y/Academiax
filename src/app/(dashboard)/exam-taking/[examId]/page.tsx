"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { examSessionService } from "@/services"
import { ServiceError } from "@/services/errors"
import { QuestionType, type AnswerValue, type ExamForTaking } from "@/types"
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudOff,
  Flag,
  LayoutGrid,
  Loader2,
  Play,
  RefreshCw,
  WifiOff,
} from "lucide-react"
import { isAnswered, useExamStore } from "@/store/exam-store"
import { useTranslation } from "@/hooks/use-translation"
import { useCountdown } from "@/hooks/use-countdown"
import { useOnline } from "@/hooks/use-online"
import { createAnswerSaver, type AnswerSaver, type SaveStatus } from "@/lib/answer-saver"
import { formatClock } from "@/lib/exam-time"

type Phase =
  | { name: "loading" }
  | { name: "notFound" }
  | { name: "loadError" }
  | { name: "intro"; exam: ExamForTaking; error?: "closed" | "failed" }
  | { name: "starting"; exam: ExamForTaking }
  | { name: "running" }

/** Failures a retry cannot fix: the session is over or the user is signed out. */
const isFinal = (error: unknown) => error instanceof ServiceError && !error.retryable

export default function ExamTakingPage() {
  const { t } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const examId = params.examId as string
  const online = useOnline()

  const { exam, session, clockOffsetMs, currentQuestionIndex, answers, flaggedQuestions } = useExamStore()
  const { begin, setCurrentQuestionIndex, setAnswer, toggleFlagQuestion, finish } = useExamStore()

  // Coming back from the review screen, the store already holds this session.
  const [phase, setPhase] = useState<Phase>(() =>
    useExamStore.getState().session?.examId === examId ? { name: "running" } : { name: "loading" }
  )
  const [navigatorOpen, setNavigatorOpen] = useState(false)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle")
  const [sessionClosed, setSessionClosed] = useState(false)
  const [finishing, setFinishing] = useState(false)

  const saverRef = useRef<AnswerSaver<AnswerValue> | null>(null)
  const finishingRef = useRef(false)

  // ---- Load: the exam (without keys), then resume a session if one is open.
  const load = useCallback(async () => {
    try {
      const loaded = await examSessionService.getExamForTaking(examId)
      if (!loaded) return setPhase({ name: "notFound" })

      const active = await examSessionService.getActiveSession(examId)
      if (!active) return setPhase({ name: "intro", exam: loaded })

      // Resume through the same call that starts a session: it returns the
      // open one together with the server clock.
      const resumed = await examSessionService.startSession(examId)
      const saved = await examSessionService.getAnswers(resumed.id)
      begin(loaded, resumed, saved)
      setPhase({ name: "running" })
    } catch {
      setPhase({ name: "loadError" })
    }
  }, [examId, begin])

  useEffect(() => {
    if (useExamStore.getState().session?.examId === examId) return
    // load sets state only after its first awaited request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [examId, load])

  async function start(target: ExamForTaking) {
    setPhase({ name: "starting", exam: target })
    try {
      const started = await examSessionService.startSession(examId)
      // Read the exam again now that a session exists: a stricter RLS policy
      // may expose questions only to someone who has started the exam.
      const [fresh, saved] = await Promise.all([
        examSessionService.getExamForTaking(examId).catch(() => null),
        examSessionService.getAnswers(started.id).catch(() => ({})),
      ])
      begin(fresh && fresh.questions.length > 0 ? fresh : target, started, saved)
      setPhase({ name: "running" })
    } catch (error) {
      setPhase({ name: "intro", exam: target, error: isFinal(error) ? "closed" : "failed" })
    }
  }

  // ---- Saving: one saver per session, flushed when the page is left.
  const sessionId = session?.id
  useEffect(() => {
    if (!sessionId) return

    const saver = createAnswerSaver<AnswerValue>({
      save: (questionId, value) => examSessionService.saveAnswer(sessionId, questionId, value),
      isRetryable: (error) => !isFinal(error),
      onStatus: (status, error) => {
        setSaveStatus(status)
        if (error instanceof ServiceError && error.code === "SESSION_CLOSED") setSessionClosed(true)
      },
    })
    saverRef.current = saver

    return () => {
      void saver.flush().finally(() => saver.dispose())
      saverRef.current = null
    }
  }, [sessionId])

  // Unsaved answers go out as soon as the connection returns.
  useEffect(() => {
    if (online && saverRef.current?.status() === "error") void saverRef.current.retry()
  }, [online])

  function answer(questionId: string, value: AnswerValue) {
    setAnswer(questionId, value)
    saverRef.current?.queue(questionId, value)
  }

  const submissionHref = `/exam-taking/${examId}/submission`

  /** Makes sure nothing typed is lost before leaving for the review screen. */
  async function goToReview() {
    await saverRef.current?.flush()
    router.push(submissionHref)
  }

  // ---- Time: derived from the server deadline, so it survives a reload.
  const remaining = useCountdown(phase.name === "running" ? session?.deadlineAt : undefined, clockOffsetMs)
  const timeUp = remaining === 0

  useEffect(() => {
    if (!timeUp || !sessionId || finishingRef.current) return
    finishingRef.current = true

    const submitAtDeadline = async () => {
      await saverRef.current?.flush()
      setFinishing(true)
      try {
        const result = await examSessionService.submitSession(sessionId)
        finish(result)
        router.replace(`/exam-taking/${examId}/results?session=${encodeURIComponent(result.sessionId)}`)
      } catch {
        // The review screen shows the failure and offers a retry.
        router.replace(submissionHref)
      }
    }
    void submitAtDeadline()
  }, [timeUp, sessionId, examId, finish, router, submissionHref])

  // ---- Screens before the exam is running.
  if (phase.name === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-live="polite">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (phase.name === "notFound" || phase.name === "loadError") {
    const failed = phase.name === "loadError"
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-destructive" />
            <p className="text-lg font-medium">
              {failed ? t("examTaking.start.loadFailed") : t("examTaking.start.examNotFound")}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              {failed && (
                <Button
                  className="gap-2"
                  onClick={() => {
                    setPhase({ name: "loading" })
                    void load()
                  }}
                >
                  <RefreshCw className="h-4 w-4" /> {t("examTaking.start.retry")}
                </Button>
              )}
              <Button variant={failed ? "outline" : "default"} onClick={() => router.back()}>
                {t("examTaking.start.goBack")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (phase.name === "intro" || phase.name === "starting") {
    const intro = phase.exam
    const starting = phase.name === "starting"
    const error = phase.name === "intro" ? phase.error : undefined

    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <CardTitle className="font-display text-2xl font-medium tracking-tight">{intro.title}</CardTitle>
            {intro.description && <p className="mt-2 text-sm text-muted-foreground">{intro.description}</p>}
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <dt className="text-muted-foreground">{t("examTaking.start.duration")}</dt>
                <dd className="figures font-medium">{intro.duration} {t("common.minutes")}</dd>
              </div>
              {/* Hidden when questions are not readable before the exam starts. */}
              {intro.questions.length > 0 && (
                <>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground">{t("examTaking.start.totalQuestions")}</dt>
                    <dd className="figures font-medium">{intro.questions.length}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground">{t("examTaking.start.totalPoints")}</dt>
                    <dd className="figures font-medium">{intro.totalPoints}</dd>
                  </div>
                </>
              )}
              {intro.passingScore !== undefined && (
                <div className="space-y-1">
                  <dt className="text-muted-foreground">{t("examTaking.start.passingScore")}</dt>
                  <dd className="figures font-medium">{intro.passingScore}%</dd>
                </div>
              )}
            </dl>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/15 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error === "closed" ? t("examTaking.start.closed") : t("examTaking.start.startFailed")}</p>
              </div>
            )}
            {!online && (
              <div role="status" className="flex items-start gap-2 rounded-lg bg-warning/15 p-3 text-sm text-warning">
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{t("examTaking.taking.offline")}</p>
              </div>
            )}

            <Button size="xl" className="w-full gap-2" disabled={starting || !online} onClick={() => void start(intro)}>
              {starting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5 rtl:-scale-x-100" />}
              {starting ? t("examTaking.start.starting") : t("examTaking.start.startExam")}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ---- The exam itself.
  if (!exam || !session) return null

  const question = exam.questions[currentQuestionIndex]
  const totalQuestions = exam.questions.length
  const answeredCount = exam.questions.filter((q) => isAnswered(answers[q.id])).length
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0
  const locked = sessionClosed || finishing || timeUp
  const lowTime = remaining !== null && remaining < 300

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top bar */}
      <div className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-sans text-sm font-medium">{exam.title}</h1>
            <p className="text-xs text-muted-foreground">
              {t("examTaking.taking.questionOf", {
                current: currentQuestionIndex + 1,
                total: totalQuestions,
              })}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <SaveIndicator status={saveStatus} online={online} t={t} onRetry={() => void saverRef.current?.retry()} />
            <span
              role="timer"
              aria-label={t("examTaking.taking.timeRemaining")}
              className={`flex items-center gap-1 font-mono text-sm ${lowTime ? "animate-pulse text-destructive" : ""}`}
            >
              <Clock className="h-4 w-4 shrink-0" />
              <span className="figures dir-ltr">{formatClock(remaining ?? 0)}</span>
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
            <Button variant="outline" size="sm" disabled={finishing} onClick={() => void goToReview()}>
              {t("examTaking.taking.submit")}
            </Button>
          </div>
        </div>
        <Progress value={progress} className="h-1 rounded-none" />

        {(finishing || timeUp) && (
          <div role="status" className="flex items-center justify-center gap-2 bg-warning/15 px-4 py-2 text-sm text-warning">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> {t("examTaking.taking.timeUp")}
          </div>
        )}
        {sessionClosed && !finishing && !timeUp && (
          <div role="alert" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-destructive/15 px-4 py-2 text-sm text-destructive">
            <span>{t("examTaking.taking.sessionClosed")}</span>
            <Button variant="outline" size="sm" onClick={() => router.push(submissionHref)}>
              {t("examTaking.taking.reviewAndSubmit")}
            </Button>
          </div>
        )}
        {!online && (
          <div role="status" className="flex items-center justify-center gap-2 bg-warning/15 px-4 py-2 text-sm text-warning">
            <WifiOff className="h-4 w-4 shrink-0" /> {t("examTaking.taking.offline")}
          </div>
        )}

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
                <Badge variant="secondary">{question ? t("examTaking.questionTypes." + question.type) : ""}</Badge>
                <span className="figures text-sm text-muted-foreground">{question?.points} {t("examTaking.taking.points")}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={flaggedQuestions.includes(question?.id || "")}
                aria-label={t("examTaking.taking.flag")}
                onClick={() => question && toggleFlagQuestion(question.id)}
                className={flaggedQuestions.includes(question?.id || "") ? "text-warning" : ""}
              >
                <Flag className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <fieldset disabled={locked} className="min-w-0 space-y-6">
                <legend className="font-display text-xl font-medium leading-snug tracking-tight">{question?.title}</legend>
                {question?.description && <p className="text-sm text-muted-foreground">{question.description}</p>}

                {(question?.type === QuestionType.SINGLE_CHOICE || question?.type === QuestionType.TRUE_FALSE) && question.options && (
                  <div className={question.type === QuestionType.TRUE_FALSE ? "flex flex-col gap-3 sm:flex-row sm:gap-4" : "space-y-3"}>
                    {question.options.map((opt) => (
                      <label
                        key={opt.id}
                        className="flex flex-1 cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:disabled]:cursor-not-allowed has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                      >
                        <input
                          type="radio"
                          name={`q-${question.id}`}
                          className="h-4 w-4 shrink-0 accent-primary"
                          checked={answers[question.id] === opt.id}
                          onChange={() => answer(question.id, opt.id)}
                        />
                        <span className="min-w-0 text-sm">{opt.text}</span>
                      </label>
                    ))}
                  </div>
                )}

                {question?.type === QuestionType.MULTIPLE_CHOICE && question.options && (
                  <div className="space-y-3">
                    {question.options.map((opt) => {
                      const selected = Array.isArray(answers[question.id]) ? (answers[question.id] as string[]) : []
                      return (
                        <label
                          key={opt.id}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:disabled]:cursor-not-allowed has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 shrink-0 accent-primary"
                            checked={selected.includes(opt.id)}
                            onChange={() =>
                              answer(
                                question.id,
                                selected.includes(opt.id) ? selected.filter((id) => id !== opt.id) : [...selected, opt.id]
                              )
                            }
                          />
                          <span className="min-w-0 text-sm">{opt.text}</span>
                        </label>
                      )
                    })}
                  </div>
                )}

                {/* Free text is sent exactly as typed: `sanitize` would strip
                    markup from a legitimate answer about HTML or JavaScript. */}
                {question?.type === QuestionType.ESSAY && (
                  <Textarea
                    sanitize={false}
                    className="min-h-[200px] w-full resize-y rounded-lg border bg-background p-4"
                    placeholder={t("examTaking.taking.essayPlaceholder")}
                    value={typeof answers[question.id] === "string" ? (answers[question.id] as string) : ""}
                    onChange={(e) => answer(question.id, e.target.value)}
                  />
                )}

                {question?.type === QuestionType.SHORT_ANSWER && (
                  <Input
                    sanitize={false}
                    className="w-full rounded-lg border bg-background p-3"
                    placeholder={t("examTaking.taking.shortAnswerPlaceholder")}
                    value={typeof answers[question.id] === "string" ? (answers[question.id] as string) : ""}
                    onChange={(e) => answer(question.id, e.target.value)}
                  />
                )}
              </fieldset>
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
              <Button disabled={finishing} onClick={() => void goToReview()}>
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

/** Tells the student whether what they typed has reached the server. */
function SaveIndicator({
  status,
  online,
  t,
  onRetry,
}: {
  status: SaveStatus
  online: boolean
  t: (key: string) => string
  onRetry: () => void
}) {
  if (status === "idle") return null

  if (status === "error") {
    return (
      <span role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
        <CloudOff className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">{t("examTaking.taking.saveFailed")}</span>
        {online && (
          <button type="button" onClick={onRetry} className="rounded-sm font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {t("examTaking.taking.retrySave")}
          </button>
        )}
      </span>
    )
  }

  return (
    <span role="status" aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {status === "saving" ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : <Check className="h-3.5 w-3.5 shrink-0 text-success" />}
      <span className="hidden sm:inline">{status === "saving" ? t("examTaking.taking.saving") : t("examTaking.taking.saved")}</span>
    </span>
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
  answers: Record<string, AnswerValue>
  flaggedQuestions: string[]
  currentQuestionIndex: number
  onSelect: (index: number) => void
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-2">
      {questions.map((q, idx) => {
        const answered = isAnswered(answers[q.id])
        const isFlagged = flaggedQuestions.includes(q.id)
        const isCurrent = idx === currentQuestionIndex

        return (
          <button
            key={q.id}
            type="button"
            onClick={() => onSelect(idx)}
            aria-current={isCurrent ? "true" : undefined}
            className={`figures h-9 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              isCurrent
                ? "ring-2 ring-primary ring-offset-2"
                : answered && isFlagged
                  ? "bg-warning/15 text-warning"
                  : answered
                    ? "bg-primary/10 text-primary"
                    : isFlagged
                      ? "bg-warning/10 text-warning"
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
