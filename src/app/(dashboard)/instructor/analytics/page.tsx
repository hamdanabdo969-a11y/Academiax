"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatsCard } from "@/components/shared/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FileText, BarChart3, TrendingUp, Award } from "lucide-react"
import { Select } from "@/components/ui/select"
import { analyticsService } from "@/services"
import type { AnalyticsData } from "@/types"
import { DashboardSkeleton } from "@/components/ui/skeleton"
import dynamic from "next/dynamic"
import { useTranslation } from "@/hooks/use-translation"

const Chart = dynamic(() => import("@/components/charts/analytics-chart"), { ssr: false })

export default function InstructorAnalyticsPage() {
  const { t } = useTranslation()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsService.getDashboardAnalytics().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading) return <DashboardSkeleton />
  if (!data) return null

  return (
    <div>
      <PageHeader title={t("dashboard.instructor.analyticsPage.title")} description={t("dashboard.instructor.analyticsPage.description")}>
        <Select options={[
          { value: "7d", label: t("dashboard.instructor.analyticsPage.last7days") },
          { value: "30d", label: t("dashboard.instructor.analyticsPage.last30days") },
          { value: "90d", label: t("dashboard.instructor.analyticsPage.last90days") },
        ]} defaultValue="30d" />
      </PageHeader>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatsCard title={t("dashboard.instructor.analyticsPage.totalStudents")} value={data.totalStudents} icon={<Users className="h-4 w-4" />} change={12} changeType="increase" />
        <StatsCard title={t("dashboard.instructor.analyticsPage.courses")} value={data.totalCourses} icon={<FileText className="h-4 w-4" />} />
        <StatsCard title={t("dashboard.instructor.analyticsPage.avgScore")} value={`${data.averageScore}%`} icon={<BarChart3 className="h-4 w-4" />} change={2.5} changeType="increase" />
        <StatsCard title={t("dashboard.instructor.analyticsPage.passRate")} value={`${data.passRate}%`} icon={<Award className="h-4 w-4" />} change={3.2} changeType="increase" />
        <StatsCard title={t("dashboard.instructor.analyticsPage.completion")} value={`${data.completionRate}%`} icon={<TrendingUp className="h-4 w-4" />} change={1.8} changeType="increase" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 mb-6">
        <Card>
          <CardHeader><CardTitle>{t("dashboard.instructor.analyticsPage.dailySubmissions")}</CardTitle></CardHeader>
          <CardContent>
            <Chart data={data.dailySubmissions} dataKey="count" xKey="date" height={250} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("dashboard.instructor.analyticsPage.scoreDistribution")}</CardTitle></CardHeader>
          <CardContent>
            <Chart data={data.scoreDistribution} dataKey="count" xKey="range" type="bar" height={250} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("dashboard.instructor.analyticsPage.examPerformance")}</CardTitle></CardHeader>
        <CardContent>
          <Chart data={data.examPerformance} dataKey="averageScore" xKey="title" type="bar" height={300} />
        </CardContent>
      </Card>
    </div>
  )
}
