"use client"

import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"
import { AuthLayout } from "@/components/layouts/auth-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail } from "lucide-react"
import { useState } from "react"

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [sent, setSent] = useState(false)
  return (
    <AuthLayout title={t("auth.forgotPasswordTitle")} subtitle={t("auth.forgotPasswordSubtitle")}>
      {sent ? (
        <div className="text-center space-y-4">
          <Mail className="h-12 w-12 text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Check your email for a password reset link.</p>
          <Link href="/login"><Button variant="outline">{t("common.back")} to login</Button></Link>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("common.email")}</Label>
            <Input id="email" type="email" placeholder="you@example.com" required />
          </div>
          <Button type="submit" className="w-full gap-2"><Mail className="h-4 w-4" /> Send Reset Link</Button>
          <p className="text-center text-sm text-muted-foreground">
            {t("common.haveAccount")} <Link href="/login" className="text-primary hover:underline">{t("common.signIn")}</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
