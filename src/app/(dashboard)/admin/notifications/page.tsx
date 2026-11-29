"use client"

import { NotificationsView } from "@/components/shared/notifications-view"
import { useTranslation } from "@/hooks/use-translation"

export default function AdminNotificationsPage() {
  const { t } = useTranslation()

  return (
    <NotificationsView
      title={t("dashboard.admin.notificationsPage.title")}
      description={t("dashboard.admin.notificationsPage.description")}
      emptyText={t("dashboard.admin.notificationsPage.noNotifications")}
      markAllLabel={t("dashboard.admin.notificationsPage.markAllRead")}
      viewDetailsLabel={t("dashboard.admin.notificationsPage.viewDetails")}
    />
  )
}
