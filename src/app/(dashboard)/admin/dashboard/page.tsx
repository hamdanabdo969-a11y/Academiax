"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatsCard } from "@/components/shared/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, Users, CreditCard, DollarSign, Activity, ArrowRight } from "lucide-react"
import { useTranslation } from "@/hooks/use-translation"
import { DashboardSkeleton } from "@/components/ui/skeleton"
import Link from "next/link"

export default function AdminDashboardPage() {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  if (loading) return <DashboardSkeleton />

  return (
    <div>
      <PageHeader title={t("dashboard.admin.dashboard.title")} description={t("dashboard.admin.dashboard.description")} />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatsCard title={t("dashboard.admin.dashboard.organizations")} value={5} icon={<Building2 className="h-4 w-4" />} change={25} changeType="increase" />
        <StatsCard title={t("dashboard.admin.dashboard.totalUsers")} value={185} icon={<Users className="h-4 w-4" />} change={12} changeType="increase" />
        <StatsCard title={t("dashboard.admin.dashboard.activeSubs")} value={3} icon={<CreditCard className="h-4 w-4" />} />
        <StatsCard title={t("dashboard.admin.dashboard.revenue")} value="$12,450" icon={<DollarSign className="h-4 w-4" />} change={8.5} changeType="increase" />
        <StatsCard title={t("dashboard.admin.dashboard.openTickets")} value={2} icon={<Activity className="h-4 w-4" />} change={1} changeType="decrease" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("dashboard.admin.dashboard.recentOrganizations")}</CardTitle>
            <Link href="/admin/organizations"><Button variant="ghost" size="sm" className="gap-1">{t("common.viewAll")} <ArrowRight className="h-3 w-3" /></Button></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Acme University", plan: "Professional", users: 45, status: "Active" },
                { name: "EduTech Solutions", plan: "Starter", users: 12, status: "Active" },
                { name: "Tech Academy", plan: "Starter", users: 8, status: "Active" },
                { name: "Global Learning Co.", plan: "Free", users: 3, status: "Inactive" },
              ].map((org, i) => (
                <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{org.name}</p>
                    <p className="text-xs text-muted-foreground">{org.plan} - {org.users} users</p>
                  </div>
                  <Badge variant={org.status === "Active" ? "success" : "secondary"}>{org.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("dashboard.admin.dashboard.recentActivity")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "New organization registered - Tech Academy", time: "2 days ago" },
                { action: "Payment received - $299 from Acme University", time: "5 days ago" },
                { action: "Support ticket resolved - Grade review", time: "1 week ago" },
                { action: "Subscription upgraded - EduTech Solutions", time: "2 weeks ago" },
              ].map((log, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary/50" />
                  <div className="flex-1">
                    <p className="text-sm">{log.action}</p>
                    <p className="text-xs text-muted-foreground">{log.time}</p>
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
