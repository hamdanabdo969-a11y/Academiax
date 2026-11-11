"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatsCard } from "@/components/shared/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, FileText, Award, Bell, Clock, ArrowRight, CheckCircle2 } from "lucide-react"
import { useAuthStore } from "@/store/auth-store"
import { useTranslation } from "@/hooks/use-translation"
import { DashboardSkeleton } from "@/components/ui/skeleton"
import Link from "next/link"

export default function StudentDashboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [loading, setLoading] = useState(true)
  const [stats] = useState({ courses: 4, exams: 3, certificates: 2, notifications: 5 })

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  if (loading) return <DashboardSkeleton />

  const recentExams = [
    { id: "exam-3", title: "Calculus Quiz 1", course: "Advanced Mathematics", status: "upcoming", date: "Jun 20" },
    { id: "exam-4", title: "HTML/CSS Assessment", course: "Web Development Bootcamp", status: "available", date: "Jun 30" },
  ]

  return (
    <div>
      <PageHeader
        title={`${t("dashboard.student.dashboard.welcome")} ${user?.name?.split(" ")[0] || "Student"}`}
        description={t("dashboard.student.dashboard.description")}
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t("dashboard.student.dashboard.enrolledCourses")} value={stats.courses} icon={<BookOpen className="h-4 w-4" />} change={12} changeType="increase" />
        <StatsCard title={t("dashboard.student.dashboard.upcomingExams")} value={stats.exams} icon={<FileText className="h-4 w-4" />} />
        <StatsCard title={t("nav.certificates")} value={stats.certificates} icon={<Award className="h-4 w-4" />} change={50} changeType="increase" />
        <StatsCard title={t("nav.notifications")} value={stats.notifications} icon={<Bell className="h-4 w-4" />} change={3} changeType="increase" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("dashboard.student.dashboard.upcomingExams")}</CardTitle>
            <Link href="/student/exams">
              <Button variant="ghost" size="sm" className="gap-1">{t("common.viewAll")} <ArrowRight className="h-3 w-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentExams.map((exam) => (
                <div key={exam.id} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{exam.title}</p>
                    <p className="text-xs text-muted-foreground">{exam.course}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={exam.status === "available" ? "success" : "warning"} className="capitalize">
                      {exam.status === "available" ? <CheckCircle2 className="h-3 w-3 me-1" /> : <Clock className="h-3 w-3 me-1" />}
                      {exam.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("dashboard.student.dashboard.recentActivity")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "Completed CS101 Midterm", time: "2 hours ago", type: "success" },
                { action: "Enrolled in Data Science Fundamentals", time: "1 day ago", type: "info" },
                { action: "Downloaded certificate - CS101", time: "3 days ago", type: "success" },
                { action: "Upcoming: Calculus Quiz 1", time: "5 days", type: "warning" },
              ].map((activity, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${
                    activity.type === "success" ? "bg-success" : activity.type === "warning" ? "bg-warning" : "bg-primary"
                  }`} />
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
