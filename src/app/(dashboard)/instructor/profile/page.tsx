"use client"

import { ProfileView } from "@/components/shared/profile-view"
import { useTranslation } from "@/hooks/use-translation"
import { BookOpen, Users, FileText, BarChart3 } from "lucide-react"

export default function InstructorProfilePage() {
  const { t, tData } = useTranslation()

  const activity =
    tData<Array<{ action: string; date: string }>>("dashboard.instructor.profile.activity") || []

  return (
    <ProfileView
      title={t("dashboard.instructor.profile.title")}
      description={t("dashboard.instructor.profile.description")}
      joinedLabel={t("dashboard.instructor.profile.joined")}
      activityTitle={t("dashboard.instructor.profile.recentActivity")}
      stats={[
        { title: t("nav.courses"), value: 6, icon: <BookOpen className="h-4 w-4" /> },
        { title: t("nav.students"), value: 185, icon: <Users className="h-4 w-4" /> },
        { title: t("nav.exams"), value: 12, icon: <FileText className="h-4 w-4" /> },
        { title: t("common.averageScore"), value: "74.3%", icon: <BarChart3 className="h-4 w-4" /> },
      ]}
      activity={activity}
    />
  )
}
