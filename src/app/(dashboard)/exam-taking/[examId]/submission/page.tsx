"use client"

import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, AlertTriangle, Send } from "lucide-react"
import { useExamStore } from "@/store/exam-store"
import { useTranslation } from "@/hooks/use-translation"

export default function SubmissionPage() {
  const { t } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const { currentExam, answers, flaggedQuestions, timeRemaining } = useExamStore()

  const totalQuestions = currentExam?.questions.length || 0
  const answeredCount = Object.keys(answers).length
  const unanswered = totalQuestions - answeredCount

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t("examTaking.submission.title")}</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">{t("examTaking.submission.subtitle")}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-lg bg-success/10">
              <p className="text-2xl font-bold text-success">{answeredCount}</p>
              <p className="text-xs text-success">{t("examTaking.submission.answered")}</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-destructive/10">
              <p className="text-2xl font-bold text-destructive">{unanswered}</p>
              <p className="text-xs text-destructive">{t("examTaking.submission.unanswered")}</p>
            </div>
          </div>

          {flaggedQuestions.length > 0 && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/15 text-warning">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <p className="text-sm">{t("examTaking.submission.flaggedWarning", { count: flaggedQuestions.length })}</p>
            </div>
          )}

          {unanswered > 0 && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/15 text-destructive">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <p className="text-sm">{t("examTaking.submission.unansweredWarning", { count: unanswered })}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 min-[400px]:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => router.back()}>
              {t("examTaking.submission.goBack")}
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={() => router.push(`/exam-taking/${params.examId}/results`)}
            >
              <Send className="h-4 w-4" /> {t("examTaking.submission.submitExam")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
