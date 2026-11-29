"use client"

import { NotificationsView } from "@/components/shared/notifications-view"
import { useTranslation } from "@/hooks/use-translation"

export default function InstructorNotificationsPage() {
  const { t } = useTranslation()

  return (
    <NotificationsView
      title={t("dashboard.instructor.notificationsPage.title")}
      description={t("dashboard.instructor.notificationsPage.description")}
      emptyText={t("dashboard.instructor.notificationsPage.noNotifications")}
      markAllLabel={t("dashboard.instructor.notificationsPage.markAllRead")}
      viewDetailsLabel={t("dashboard.instructor.notificationsPage.view")}
    />
  )
}
