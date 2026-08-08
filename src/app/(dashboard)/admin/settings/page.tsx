"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useTheme } from "next-themes"
import { useTranslation } from "@/hooks/use-translation"

export default function AdminSettingsPage() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  return (
    <div className="max-w-3xl">
      <PageHeader title={t("dashboard.admin.settingsPage.title")} description={t("dashboard.admin.settingsPage.description")} />

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>{t("dashboard.admin.settingsPage.generalSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t("dashboard.admin.settingsPage.siteName")}</Label>
              <Input defaultValue="ExamFlow" />
            </div>
            <div className="space-y-2">
              <Label>{t("dashboard.admin.settingsPage.supportEmail")}</Label>
              <Input defaultValue="support@examflow.com" type="email" />
            </div>
            <Button>{t("dashboard.admin.settingsPage.saveChanges")}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("dashboard.admin.settingsPage.securitySection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.admin.settingsPage.allowRegistration")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.admin.settingsPage.allowRegistrationDesc")}</p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.admin.settingsPage.requireEmailVerification")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.admin.settingsPage.requireEmailVerificationDesc")}</p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.admin.settingsPage.enableTwoFactor")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.admin.settingsPage.enableTwoFactorDesc")}</p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("dashboard.admin.settingsPage.emailSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t("dashboard.admin.settingsPage.smtpHost")}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.admin.settingsPage.smtpPort")}</p>
              </div>
              <Switch checked={theme === "dark"} onCheckedChange={(c) => setTheme(c ? "dark" : "light")} />
            
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
