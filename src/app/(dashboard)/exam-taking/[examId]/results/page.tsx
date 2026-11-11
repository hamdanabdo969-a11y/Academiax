"use client"

import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Award, Download, Home, RotateCcw } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useTranslation } from "@/hooks/use-translation"

export default function ExamResultsPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const params = useParams()

  const score = 78
  const passed = score >= 60

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            {passed ? (
              <CheckCircle2 className="h-16 w-16 text-success" />
            ) : (
              <XCircle className="h-16 w-16 text-destructive" />
            )}
          </div>
          <CardTitle className="text-2xl">{passed ? t("examTaking.results.congratulations") : t("examTaking.results.betterLuck")}</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            {passed ? t("examTaking.results.passed") : t("examTaking.results.failed")}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-5xl font-bold">{score}%</p>
            <Progress value={score} className="mt-2 h-2" variant={passed ? "success" : "danger"} />
            <p className="mt-1 text-sm text-muted-foreground">{t("examTaking.results.passingScore", { score: 60 })}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center p-3 rounded-lg bg-muted">
              <p className="font-semibold">{t("examTaking.results.correct")}</p>
              <p className="text-2xl font-bold text-success">16</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted">
              <p className="font-semibold">{t("examTaking.results.incorrect")}</p>
              <p className="text-2xl font-bold text-destructive">4</p>
            </div>
          </div>

          {passed && (
            <Button variant="outline" className="w-full gap-2">
              <Download className="h-4 w-4" /> {t("examTaking.results.downloadCertificate")}
            </Button>
          )}

          {/* Stacked on the narrowest phones, side by side once there is room. */}
          <div className="flex flex-col gap-3 min-[400px]:flex-row">
            <Button variant="outline" className="flex-1 gap-1" onClick={() => router.push("/student/dashboard")}>
              <Home className="h-4 w-4 shrink-0" /> {t("examTaking.results.dashboard")}
            </Button>
            <Button className="flex-1 gap-1" onClick={() => router.push("/student/exams")}>
              <Award className="h-4 w-4 shrink-0" /> {t("examTaking.results.viewDetails")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
