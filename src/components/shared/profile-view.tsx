"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatsCard } from "@/components/shared/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { useAuthStore } from "@/store/auth-store"
import { useTranslation } from "@/hooks/use-translation"
import { Mail, Calendar, Shield, TrendingUp } from "lucide-react"

export interface ProfileStat {
  title: string
  value: string | number
  icon: React.ReactNode
}

export interface ProfileActivity {
  action: string
  date: string
}

interface ProfileViewProps {
  title: string
  description: string
  joinedLabel: string
  activityTitle: string
  stats: ProfileStat[]
  activity: ProfileActivity[]
}

/** Shared account page used by the student, instructor and admin profile routes. */
export function ProfileView({
  title,
  description,
  joinedLabel,
  activityTitle,
  stats,
  activity,
}: ProfileViewProps) {
  const { t, format } = useTranslation()
  const user = useAuthStore((s) => s.user)

  const role = user?.role?.replace(/_/g, " ")

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={title} description={description} />

      {/* Single column on phones; the identity card sits beside the detail
          column only once there is room for both. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card className="self-start">
          <CardContent className="pt-6 text-center">
            <Avatar
              src={user?.avatar}
              alt={user?.name}
              fallback={user?.name?.charAt(0)}
              size="xl"
              className="mx-auto"
            />
            <h2 className="mt-4 text-xl font-bold">{user?.name}</h2>
            <p className="break-all text-sm text-muted-foreground">{user?.email}</p>
            <Badge variant="secondary" className="mt-2 capitalize">{role}</Badge>

            <dl className="mt-6 space-y-3 text-start text-sm">
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 break-all">{user?.email}</span>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span>
                  {joinedLabel} {user?.createdAt ? format.date(user.createdAt) : "--"}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="capitalize">{role}</span>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {stats.map((stat, i) => (
              <StatsCard key={i} title={stat.title} value={stat.value} icon={stat.icon} />
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{activityTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">{t("common.noResults")}</p>
              ) : (
                <div className="space-y-4">
                  {activity.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0">
                      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{item.action}</p>
                        <p className="text-xs text-muted-foreground">{item.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
