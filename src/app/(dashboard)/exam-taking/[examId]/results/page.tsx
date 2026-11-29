"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Award, CheckCircle2, ClipboardCheck, Home, RefreshCw, XCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { resultService } from "@/services"
import { useExamStore } from "@/store/exam-store"
import { useTranslation } from "@/hooks/use-translation"
import type { ExamResult } from "@/types"

type State = { name: "loading" } | { name: "error" } | { name: "none" } | { name: "ready"; result: ExamResult }

export default function ExamResultsPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const params = useParams()
  const examId = params.examId as string

  // Straight after submitting, the result is already in the store. On a
  // reload or a link from the exam list it is read back from the server.
  const [state, setState] = useState<State>(() => {
    const stored = useExamStore.getState().result
    return stored && stored.examId === examId ? { name: "ready", result: stored } : { name: "loading" }
  })

  const load = useCallback(async () => {
    try {
      const sessionId = new URLSearchParams(window.location.search).get("session")
      const result = sessionId ? await resultService.getResult(sessionId) : await resultService.getLatestResult(examId)
      setState(result ? { name: "ready", result } : { name: "none" })
    } catch {
      setState({ name: "error" })
    }
  }, [examId])

  useEffect(() => {
    const stored = useExamStore.getState().result
    if (stored && stored.examId === examId) return
    // load sets state only after its awaited request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [examId, load])

  const actions = (
    <div className="flex flex-col gap-3 min-[400px]:flex-row">
      <Button variant="outline" className="flex-1 gap-1" onClick={() => router.push("/student/dashboard")}>
        <Home className="h-4 w-4 shrink-0" /> {t("examTaking.results.dashboard")}
      </Button>
      <Button className="flex-1 gap-1" onClick={() => router.push("/student/exams")}>
        <Award className="h-4 w-4 shrink-0" /> {t("examTaking.results.viewDetails")}
      </Button>
    </div>
  )

  if (state.name === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4" role="status" aria-live="polite">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">{t("examTaking.results.loading")}</p>
      </div>
    )
  }

  if (state.name === "error" || state.name === "none") {
    const failed = state.name === "error"
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardContent className="space-y-6 py-10 text-center">
            <AlertTriangle className={`mx-auto h-12 w-12 ${failed ? "text-destructive" : "text-muted-foreground"}`} />
            <p className="text-lg font-medium">
              {failed ? t("examTaking.results.loadFailed") : t("examTaking.results.notAvailable")}
            </p>
            {failed && (
              <Button
                className="gap-2"
                onClick={() => {
                  setState({ name: "loading" })
                  void load()
                }}
              >
                <RefreshCw className="h-4 w-4" /> {t("examTaking.start.retry")}
              </Button>
            )}
            {actions}
          </CardContent>
        </Card>
      </div>
    )
  }

  const { result } = state
  // `passed` is undefined when neither the server nor the exam defines a pass
  // mark; the screen then reports the score without a verdict.
  const verdict = result.passed
  const hasCounts = result.correctCount !== undefined && result.incorrectCount !== undefined

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            {verdict === true && <CheckCircle2 className="h-16 w-16 text-success" />}
            {verdict === false && <XCircle className="h-16 w-16 text-destructive" />}
            {verdict === undefined && <ClipboardCheck className="h-16 w-16 text-primary" />}
          </div>
          <CardTitle className="font-display text-2xl font-medium tracking-tight">
            {verdict === true && t("examTaking.results.congratulations")}
            {verdict === false && t("examTaking.results.betterLuck")}
            {verdict === undefined && t("examTaking.results.submitted")}
          </CardTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            {verdict === true && t("examTaking.results.passed")}
            {verdict === false && t("examTaking.results.failed")}
            {verdict === undefined && t("examTaking.results.submittedDescription")}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="figures dir-ltr font-display text-6xl font-semibold tracking-tight">{result.percentage}%</p>
            <Progress
              value={result.percentage}
              className="mt-3 h-2"
              variant={verdict === true ? "success" : verdict === false ? "danger" : "default"}
            />
            {result.passingScore !== undefined && (
              <p className="mt-2 text-sm text-muted-foreground">
                {t("examTaking.results.passingScore", { score: result.passingScore })}
              </p>
            )}
          </div>

          {hasCounts && (
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg bg-muted p-3 text-center">
                <dt className="font-semibold">{t("examTaking.results.correct")}</dt>
                <dd className="figures font-display text-3xl font-semibold text-success">{result.correctCount}</dd>
              </div>
              <div className="rounded-lg bg-muted p-3 text-center">
                <dt className="font-semibold">{t("examTaking.results.incorrect")}</dt>
                <dd className="figures font-display text-3xl font-semibold text-destructive">{result.incorrectCount}</dd>
              </div>
            </dl>
          )}

          {/* Stacked on the narrowest phones, side by side once there is room. */}
          {actions}
        </CardContent>
      </Card>
    </div>
  )
}
