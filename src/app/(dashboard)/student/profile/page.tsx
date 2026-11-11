"use client"

import { ProfileView } from "@/components/shared/profile-view"
import { useTranslation } from "@/hooks/use-translation"
import { BookOpen, Award } from "lucide-react"

export default function StudentProfilePage() {
  const { t, tData } = useTranslation()

  const activity =
    tData<Array<{ action: string; date: string }>>("dashboard.student.profile.activity") || []

  return (
    <ProfileView
      title={t("dashboard.student.profile.title")}
      description={t("dashboard.student.profile.description")}
      joinedLabel={t("dashboard.student.profile.joined")}
      activityTitle={t("dashboard.student.profile.recentActivity")}
      stats={[
        { title: t("dashboard.student.profile.courses"), value: 4, icon: <BookOpen className="h-4 w-4" /> },
        { title: t("dashboard.student.profile.certificates"), value: 2, icon: <Award className="h-4 w-4" /> },
      ]}
      activity={activity}
    />
  )
}
