"use client"

import { useTranslation } from "@/hooks/use-translation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { useAuthStore } from "@/store/auth-store"
import { Mail, Calendar, Shield, BookOpen, Award, TrendingUp } from "lucide-react"
import { StatsCard } from "@/components/shared/stats-card"

export default function StudentProfilePage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)

  return (
    <div className="max-w-4xl">
      <PageHeader title={t("dashboard.student.profile.title")} description={t("dashboard.student.profile.description")} />

      <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
        <Card>
          <CardContent className="pt-6 text-center">
            <Avatar src={user?.avatar} alt={user?.name} fallback={user?.name?.charAt(0)} size="xl" className="mx-auto" />
            <h2 className="text-xl font-bold mt-4">{user?.name}</h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <Badge variant="secondary" className="mt-2">{user?.role?.replace(/_/g, " ")}</Badge>
            <div className="mt-6 space-y-3 text-left text-sm">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> {user?.email}</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" /> {t("dashboard.student.profile.joined")} {user?.createdAt?.toLocaleDateString()}</div>
              <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-muted-foreground" /> {user?.role?.replace(/_/g, " ")}</div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <StatsCard title={t("dashboard.student.profile.courses")} value={4} icon={<BookOpen className="h-4 w-4" />} />
            <StatsCard title={t("dashboard.student.profile.certificates")} value={2} icon={<Award className="h-4 w-4" />} />
          </div>

          <Card>
            <CardHeader><CardTitle>{t("dashboard.student.profile.recentActivity")}</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: "Completed CS101 Midterm - Score: 78%", date: "May 15, 2024" },
                  { action: "Earned certificate - Introduction to CS", date: "May 20, 2024" },
                  { action: "Enrolled in Data Science Fundamentals", date: "Jun 1, 2024" },
                ].map((act, i) => (
                  <div key={i} className="flex items-center gap-3 pb-3 border-b last:border-0 last:pb-0">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm">{act.action}</p>
                      <p className="text-xs text-muted-foreground">{act.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
