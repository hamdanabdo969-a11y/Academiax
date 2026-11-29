"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/hooks/use-translation"
import { AuthLayout } from "@/components/layouts/auth-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MailCheck, UserPlus } from "lucide-react"
import { homePathFor } from "@/lib/access"
import { useAuthStore } from "@/store/auth-store"

export default function RegisterPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const { register, isLoading, error } = useAuthStore()
  const [localError, setLocalError] = useState<string | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get("password") || "")

    setLocalError(null)
    if (password.length < 8) return setLocalError("auth.errors.WEAK_PASSWORD")
    if (password !== String(form.get("confirmPassword") || "")) return setLocalError("auth.passwordMismatch")

    setAttempted(true)
    const outcome = await register({
      name: `${form.get("firstName") || ""} ${form.get("lastName") || ""}`.trim(),
      email: String(form.get("email") || ""),
      password,
    })

    if (outcome === "signed-in") router.push(homePathFor(useAuthStore.getState().user?.role))
    else if (outcome === "confirm-email") setConfirmEmail(true)
  }

  if (confirmEmail) {
    return (
      <AuthLayout title={t("auth.registerTitle")}>
        <div role="status" className="space-y-4 text-center">
          <MailCheck className="mx-auto h-12 w-12 text-primary" />
          <p className="text-sm text-muted-foreground">{t("auth.confirmEmailSent")}</p>
          <Link href="/login"><Button variant="outline">{t("auth.backToLogin")}</Button></Link>
        </div>
      </AuthLayout>
    )
  }

  const message = localError ? t(localError) : attempted && error ? t("auth.errors." + error) : null

  return (
    <AuthLayout title={t("auth.registerTitle")} subtitle={t("auth.registerSubtitle")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">{t("common.firstName")}</Label>
            <Input id="firstName" name="firstName" autoComplete="given-name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">{t("common.lastName")}</Label>
            <Input id="lastName" name="lastName" autoComplete="family-name" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t("common.email")}</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required sanitize={false} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("common.password")}</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">{t("common.confirmPassword")}</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        {message && (
          <p role="alert" className="text-sm text-destructive">{message}</p>
        )}
        <Button type="submit" className="w-full gap-2" disabled={isLoading}>
          {isLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <UserPlus className="h-4 w-4" />}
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
