"use client"

import { useTranslation } from "@/hooks/use-translation"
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

export default function StudentSettingsPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { theme, setTheme } = useTheme()

  return (
    <div className="max-w-3xl">
      <PageHeader title={t("dashboard.student.settings.title")} description={t("dashboard.student.settings.description")} />

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>{t("dashboard.student.settings.profileSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar src={user?.avatar} alt={user?.name} fallback={user?.name?.charAt(0)} size="xl" />
              <Button variant="outline" size="sm">{t("dashboard.student.settings.changeAvatar")}</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("dashboard.student.settings.fullName")}</Label>
                <Input defaultValue={user?.name} />
              </div>
              <div className="space-y-2">
                <Label>{t("dashboard.student.settings.email")}</Label>
                <Input defaultValue={user?.email} type="email" />
              </div>
            </div>
            <Button>{t("dashboard.student.settings.saveChanges")}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("dashboard.student.settings.preferencesSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.student.settings.emailNotifications")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.student.settings.emailNotificationsDesc")}</p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.student.settings.darkMode")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.student.settings.darkModeDesc")}</p>
              </div>
              <Switch checked={theme === "dark"} onCheckedChange={(c) => setTheme(c ? "dark" : "light")} />
            
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
