"use client"

import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"
import { AuthLayout } from "@/components/layouts/auth-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UserPlus } from "lucide-react"

export default function RegisterPage() {
  const { t } = useTranslation()

  return (
    <AuthLayout title={t("auth.registerTitle")} subtitle={t("auth.registerSubtitle")}>
      <form className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">{t("common.firstName")}</Label>
            <Input id="firstName" placeholder="John" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">{t("common.lastName")}</Label>
            <Input id="lastName" placeholder="Doe" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t("common.email")}</Label>
          <Input id="email" type="email" placeholder="you@example.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("common.password")}</Label>
          <Input id="password" type="password" placeholder="Create a password" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">{t("common.confirmPassword")}</Label>
          <Input id="confirmPassword" type="password" placeholder="Confirm your password" required />
        </div>
        <Button type="submit" className="w-full gap-2">
          <UserPlus className="h-4 w-4" />
          {t("common.createAccount")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("common.haveAccount")}{" "}
        <Link href="/login" className="text-primary hover:underline font-medium">{t("common.signIn")}</Link>
      </p>
    </AuthLayout>
  )
}
