"use client"

import Link from "next/link"
import { useState } from "react"
import { useTranslation } from "@/hooks/use-translation"
import { AuthLayout } from "@/components/layouts/auth-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle2, KeyRound } from "lucide-react"
import { authService } from "@/services"
import { AuthError } from "@/services/errors"

/**
 * Where the password-recovery email lands. Supabase signs the user in from the
 * link in the URL (detectSessionInUrl), so by the time the form is submitted
 * there is a session to change the password on. Opened without that link, the
 * update is refused and the error is shown.
 */
export default function ResetPasswordPage() {
  const { t } = useTranslation()
  const [state, setState] = useState<"idle" | "saving" | "done">("idle")
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get("password") || "")

    setError(null)
    if (password.length < 8) return setError("auth.errors.WEAK_PASSWORD")
    if (password !== String(form.get("confirmPassword") || "")) return setError("auth.passwordMismatch")

    setState("saving")
    try {
      await authService.updatePassword(password)
      setState("done")
    } catch (err) {
      setError("auth.errors." + (err instanceof AuthError && err.code !== "UNKNOWN" ? err.code : "RESET_LINK_INVALID"))
      setState("idle")
    }
  }

  return (
    <AuthLayout title={t("auth.resetPasswordTitle")} subtitle={t("auth.resetPasswordSubtitle")}>
      {state === "done" ? (
        <div role="status" className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <p className="text-sm text-muted-foreground">{t("auth.passwordUpdated")}</p>
          <Link href="/login"><Button>{t("common.signIn")}</Button></Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">{t("auth.newPassword")}</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">{t("common.confirmPassword")}</Label>
            <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
          <Button type="submit" className="w-full gap-2" disabled={state === "saving"}>
            {state === "saving" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <KeyRound className="h-4 w-4" />}
            {t("auth.updatePassword")}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
