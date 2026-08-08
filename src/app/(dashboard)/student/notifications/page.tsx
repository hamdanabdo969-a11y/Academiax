"use client"

import { useEffect } from "react"
import { useTranslation } from "@/hooks/use-translation"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useNotificationStore } from "@/store/notification-store"
import { useAuthStore } from "@/store/auth-store"
import { Bell, CheckCheck, Clock } from "lucide-react"
import Link from "next/link"

export default function StudentNotificationsPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { notifications, markAsRead, markAllAsRead, fetchNotifications } = useNotificationStore()

  useEffect(() => {
    if (user) fetchNotifications(user.id)
  }, [user, fetchNotifications])

  return (
    <div>
      <PageHeader title={t("dashboard.student.notifications.title")} description={t("dashboard.student.notifications.description")}>
        <Button variant="outline" size="sm" onClick={() => markAllAsRead()} className="gap-1">
          <CheckCheck className="h-4 w-4" /> {t("dashboard.student.notifications.markAllRead")}
        </Button>
      </PageHeader>

      <div className="space-y-2">
        {notifications.length === 0 && (
          <div className="text-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">{t("dashboard.student.notifications.noNotifications")}</p>
          </div>
        )}
        {notifications.map((notif) => (
          <Card
            key={notif.id}
            className={`cursor-pointer transition-colors hover:border-primary/50 ${!notif.read ? "border-l-4 border-l-primary" : ""}`}
            onClick={() => !notif.read && markAsRead(notif.id)}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${!notif.read ? "bg-primary" : "bg-transparent"}`} />
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{notif.title}</p>
                    <p className="text-sm text-muted-foreground">{notif.message}</p>
                  </div>
                  <Badge variant={notif.type === "error" ? "destructive" : notif.type === "warning" ? "warning" : notif.type === "success" ? "success" : "info"}>
                    {notif.type}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                  {notif.link && (
                    <Link href={notif.link} className="text-xs text-primary hover:underline ml-auto">
                      {t("dashboard.student.notifications.viewDetails")}
                    </Link>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
