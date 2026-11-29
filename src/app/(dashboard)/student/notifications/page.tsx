"use client"

import { NotificationsView } from "@/components/shared/notifications-view"
import { useTranslation } from "@/hooks/use-translation"

export default function StudentNotificationsPage() {
  const { t } = useTranslation()

  return (
    <NotificationsView
      title={t("dashboard.student.notifications.title")}
      description={t("dashboard.student.notifications.description")}
      emptyText={t("dashboard.student.notifications.noNotifications")}
      markAllLabel={t("dashboard.student.notifications.markAllRead")}
      viewDetailsLabel={t("dashboard.student.notifications.viewDetails")}
    />
  )
}
