"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Clock, Loader2, Send, WifiOff } from "lucide-react"
import { examSessionService } from "@/services"
import { isAnswered, useExamStore } from "@/store/exam-store"
import { useTranslation } from "@/hooks/use-translation"
import { useCountdown } from "@/hooks/use-countdown"
import { useOnline } from "@/hooks/use-online"
import { formatClock } from "@/lib/exam-time"

export default function SubmissionPage() {
  const { t } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const examId = params.examId as string
  const online = useOnline()

  const { exam, session, answers, flaggedQuestions, clockOffsetMs, finish } = useExamStore()
  const [submitting, setSubmitting] = useState(false)
  const [failed, setFailed] = useState(false)
  // A ref as well as state: two clicks in the same tick both see the old
  // state value, but only the first sees the ref unset.
  const inFlight = useRef(false)

  const hasSession = session?.examId === examId && !!exam
  const remaining = useCountdown(hasSession ? session?.deadlineAt : undefined, clockOffsetMs)

  // Opened directly or reloaded: the exam page restores the session, then the
  // student can come back here.
  useEffect(() => {
    if (!hasSession && !inFlight.current) router.replace(`/exam-taking/${examId}`)
  }, [hasSession, examId, router])

  async function submit() {
    if (!session || inFlight.current) return
    inFlight.current = true
    setSubmitting(true)
    setFailed(false)

    try {
      // Scored on the server. Calling it twice returns the same result.
      const result = await examSessionService.submitSession(session.id)
      finish(result)
      router.replace(`/exam-taking/${examId}/results?session=${encodeURIComponent(result.sessionId)}`)
    } catch {
      inFlight.current = false
      setSubmitting(false)
      setFailed(true)
    }
  }

  // Time ran out while reviewing: submit without waiting for a click.
  const timeUp = remaining === 0
  useEffect(() => {
    if (timeUp && hasSession && !inFlight.current) void submit()
    // `submit` reads only refs and the current session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp, hasSession])

  if (!hasSession || !exam) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const totalQuestions = exam.questions.length
  const answeredCount = exam.questions.filter((q) => isAnswered(answers[q.id])).length
  const unanswered = totalQuestions - answeredCount

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="font-display text-2xl font-medium tracking-tight">{t("examTaking.submission.title")}</CardTitle>
          <p className="mt-2 text-sm text-muted-foreground">{t("examTaking.submission.subtitle")}</p>
          {remaining !== null && (
            <p className="mt-3 flex items-center justify-center gap-1.5 font-mono text-sm text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0" />
              <span className="figures dir-ltr">{formatClock(remaining)}</span>
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-success/10 p-4 text-center">
              <p className="figures font-display text-3xl font-semibold text-success">{answeredCount}</p>
              <p className="text-xs text-success">{t("examTaking.submission.answered")}</p>
            </div>
            <div className={`rounded-lg p-4 text-center ${unanswered > 0 ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
              <p className="figures font-display text-3xl font-semibold">{unanswered}</p>
              <p className="text-xs">{t("examTaking.submission.unanswered")}</p>
            </div>
          </div>

          {flaggedQuestions.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg bg-warning/15 p-3 text-warning">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-sm">{t("examTaking.submission.flaggedWarning", { count: flaggedQuestions.length })}</p>
            </div>
          )}

          {unanswered > 0 && (
            <div className="flex items-start gap-2 rounded-lg bg-destructive/15 p-3 text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-sm">{t("examTaking.submission.unansweredWarning", { count: unanswered })}</p>
            </div>
          )}

          {!online && (
            <div role="status" className="flex items-start gap-2 rounded-lg bg-warning/15 p-3 text-warning">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-sm">{t("examTaking.submission.offline")}</p>
            </div>
          )}

          {failed && online && (
            <div role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/15 p-3 text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-sm">{t("examTaking.submission.submitFailed")}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 min-[400px]:flex-row">
            <Button variant="outline" className="flex-1" disabled={submitting || timeUp} onClick={() => router.push(`/exam-taking/${examId}`)}>
              {t("examTaking.submission.goBack")}
            </Button>
            <Button className="flex-1 gap-2" disabled={submitting || !online} aria-busy={submitting} onClick={() => void submit()}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 rtl:-scale-x-100" />}
              {submitting ? t("examTaking.submission.submitting") : failed ? t("examTaking.start.retry") : t("examTaking.submission.submitExam")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
