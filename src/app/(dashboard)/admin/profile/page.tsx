"use client"

import { ProfileView } from "@/components/shared/profile-view"
import { useTranslation } from "@/hooks/use-translation"
import { Building2, Users, CreditCard, Headphones } from "lucide-react"

export default function AdminProfilePage() {
  const { t, tData } = useTranslation()

  const activity =
    tData<Array<{ action: string; date: string }>>("dashboard.admin.profile.activity") || []

  return (
    <ProfileView
      title={t("dashboard.admin.profile.title")}
      description={t("dashboard.admin.profile.description")}
      joinedLabel={t("dashboard.admin.profile.joined")}
      activityTitle={t("dashboard.admin.profile.recentActivity")}
      stats={[
        { title: t("nav.organizations"), value: 5, icon: <Building2 className="h-4 w-4" /> },
        { title: t("nav.users"), value: 185, icon: <Users className="h-4 w-4" /> },
        { title: t("nav.subscriptions"), value: 3, icon: <CreditCard className="h-4 w-4" /> },
        { title: t("nav.supportTickets"), value: 2, icon: <Headphones className="h-4 w-4" /> },
      ]}
      activity={activity}
    />
  )
}
