"use client"

import { useEffect } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/empty-state"
import { useNotificationStore } from "@/store/notification-store"
import { useAuthStore } from "@/store/auth-store"
import { useTranslation } from "@/hooks/use-translation"
import { Bell, CheckCheck, Clock } from "lucide-react"

interface NotificationsViewProps {
  title: string
  description: string
  emptyText: string
  markAllLabel: string
  viewDetailsLabel: string
}

/**
 * Shared notification centre. Student, instructor and admin all render this so
 * the three routes cannot drift apart.
 */
export function NotificationsView({
  title,
  description,
  emptyText,
  markAllLabel,
  viewDetailsLabel,
}: NotificationsViewProps) {
  const { format } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { notifications, markAsRead, markAllAsRead, fetchNotifications } = useNotificationStore()

  useEffect(() => {
    if (user) fetchNotifications(user.id)
  }, [user, fetchNotifications])

  return (
    <div>
      <PageHeader title={title} description={description}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAllAsRead()}
          className="w-full gap-1 sm:w-auto"
          disabled={notifications.length === 0}
        >
          <CheckCheck className="h-4 w-4" /> {markAllLabel}
        </Button>
      </PageHeader>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="p-0">
            <EmptyState icon={<Bell className="h-12 w-12" />} title={emptyText} />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <Card
              key={notif.id}
              // `border-s-4` is the logical form of the old `border-l-4`, so the
              // unread marker sits on the correct edge in Arabic too.
              className={`cursor-pointer transition-colors hover:border-primary/50 ${
                !notif.read ? "border-s-4 border-s-primary" : ""
              }`}
              onClick={() => !notif.read && markAsRead(notif.id)}
            >
              <CardContent className="flex items-start gap-3 p-4">
                <div
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    !notif.read ? "bg-primary" : "bg-transparent"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{notif.title}</p>
                      <p className="text-sm text-muted-foreground">{notif.message}</p>
                    </div>
                    <Badge
                      className="w-fit shrink-0"
                      variant={
                        notif.type === "error"
                          ? "destructive"
                          : notif.type === "warning"
                            ? "warning"
                            : notif.type === "success"
                              ? "success"
                              : "info"
                      }
                    >
                      {notif.type}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Clock className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{format.date(notif.createdAt)}</span>
                    {notif.link && (
                      <Link
                        href={notif.link}
                        className="ms-auto text-xs text-primary hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {viewDetailsLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
