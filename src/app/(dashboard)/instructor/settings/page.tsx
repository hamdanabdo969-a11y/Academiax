"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useAuthStore } from "@/store/auth-store"
import { useTheme } from "next-themes"
import { Avatar } from "@/components/ui/avatar"
import { useTranslation } from "@/hooks/use-translation"

export default function InstructorSettingsPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { theme, setTheme } = useTheme()

  return (
    <div className="max-w-3xl">
      <PageHeader title={t("dashboard.instructor.settingsPage.title")} description={t("dashboard.instructor.settingsPage.description")} />

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>{t("dashboard.instructor.settingsPage.profileSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar src={user?.avatar} alt={user?.name} fallback={user?.name?.charAt(0)} size="xl" />
              <Button variant="outline" size="sm">{t("dashboard.instructor.settingsPage.changeAvatar")}</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("dashboard.instructor.settingsPage.fullName")}</Label>
                <Input defaultValue={user?.name} />
              </div>
              <div className="space-y-2">
                <Label>{t("dashboard.instructor.settingsPage.email")}</Label>
                <Input defaultValue={user?.email} type="email" />
              </div>
            </div>
            <Button>{t("dashboard.instructor.settingsPage.saveChanges")}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("dashboard.instructor.settingsPage.preferencesSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.instructor.settingsPage.emailNotifications")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.instructor.settingsPage.emailNotificationsDesc")}</p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.instructor.settingsPage.darkMode")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.instructor.settingsPage.darkModeDesc")}</p>
              </div>
              <Switch checked={theme === "dark"} onCheckedChange={(c) => setTheme(c ? "dark" : "light")} />
            
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
