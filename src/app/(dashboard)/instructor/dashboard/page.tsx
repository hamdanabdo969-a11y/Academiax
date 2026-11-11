"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatsCard } from "@/components/shared/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Users, FileText, BarChart3, ArrowRight, Plus } from "lucide-react"
import { useAuthStore } from "@/store/auth-store"
import { useTranslation } from "@/hooks/use-translation"
import { DashboardSkeleton } from "@/components/ui/skeleton"
import Link from "next/link"

export default function InstructorDashboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  if (loading) return <DashboardSkeleton />

  return (
    <div>
      <PageHeader
        title={`${t("dashboard.instructor.dashboard.welcome")} ${user?.name?.split(" ")[0] || "Instructor"}`}
        description={t("dashboard.instructor.dashboard.description")}
      >
        <Link href="/instructor/exams/new">
          <Button className="gap-1"><Plus className="h-4 w-4" /> {t("dashboard.instructor.dashboard.createExam")}</Button>
        </Link>
      </PageHeader>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t("dashboard.instructor.dashboard.activeCourses")} value={6} icon={<BookOpen className="h-4 w-4" />} change={16} changeType="increase" />
        <StatsCard title={t("dashboard.instructor.dashboard.totalStudents")} value={185} icon={<Users className="h-4 w-4" />} change={12} changeType="increase" />
        <StatsCard title={t("dashboard.instructor.dashboard.examsCreatedTitle")} value={12} icon={<FileText className="h-4 w-4" />} change={8} changeType="increase" />
        <StatsCard title={t("dashboard.instructor.dashboard.avgScore")} value="74.3%" icon={<BarChart3 className="h-4 w-4" />} change={2.5} changeType="increase" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("dashboard.instructor.dashboard.recentExams")}</CardTitle>
            <Link href="/instructor/exams"><Button variant="ghost" size="sm" className="gap-1">{t("common.viewAll")} <ArrowRight className="h-3 w-3" /></Button></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { title: "CS101 Midterm", course: "CS101", submissions: 45, avgScore: 72.5, status: "Completed" },
                { title: "HTML/CSS Assessment", course: "Web Dev", submissions: 25, avgScore: 81.5, status: "Active" },
                { title: "Calculus Quiz 1", course: "MATH201", submissions: 12, avgScore: 68.3, status: "Active" },
              ].map((exam, i) => (
                <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{exam.title}</p>
                    <p className="text-xs text-muted-foreground">{exam.course} - {exam.submissions} submissions</p>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-medium">{exam.avgScore}%</p>
                    <Badge variant={exam.status === "Completed" ? "info" : "success"}>{exam.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("dashboard.instructor.dashboard.recentActivity")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "Exam graded - CS101 Midterm", time: "2 hours ago" },
                { action: "New student enrolled - Sophie Brown", time: "1 day ago" },
                { action: "Created exam - Calculus Quiz 1", time: "2 days ago" },
                { action: "Updated question bank - 5 questions added", time: "3 days ago" },
                { action: "Course published - Machine Learning & AI", time: "5 days ago" },
              ].map((activity, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary/50" />
                  <div className="flex-1">
                    <p className="text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
