"use client"

import Link from "next/link"
import { useState } from "react"
import { useTranslation } from "@/hooks/use-translation"
import { AuthLayout } from "@/components/layouts/auth-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail } from "lucide-react"
import { authService } from "@/services"
import { AuthError } from "@/services/errors"

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get("email") || "")

    setError(null)
    setState("sending")
    try {
      await authService.requestPasswordReset(email)
      setState("sent")
    } catch (err) {
      setError(err instanceof AuthError ? err.code : "UNKNOWN")
      setState("idle")
    }
  }

  return (
    <AuthLayout title={t("auth.forgotPasswordTitle")} subtitle={t("auth.forgotPasswordSubtitle")}>
      {state === "sent" ? (
        <div role="status" className="space-y-4 text-center">
          <Mail className="mx-auto h-12 w-12 text-primary" />
          <p className="text-sm text-muted-foreground">{t("auth.resetEmailSent")}</p>
          <Link href="/login"><Button variant="outline">{t("auth.backToLogin")}</Button></Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("common.email")}</Label>
            <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required sanitize={false} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{t("auth.errors." + error)}</p>}
          <Button type="submit" className="w-full gap-2" disabled={state === "sending"}>
            {state === "sending" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Mail className="h-4 w-4" />}
            {t("auth.sendResetLink")}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            {t("common.haveAccount")} <Link href="/login" className="text-primary hover:underline">{t("common.signIn")}</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
