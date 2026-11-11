"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/auth-store"
import { useTranslation } from "@/hooks/use-translation"
import { AuthLayout } from "@/components/layouts/auth-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { AlertTriangle, LogIn } from "lucide-react"
import { isMockMode } from "@/lib/config"
import { homePathFor, safeNextPath } from "@/lib/access"

// Shown only with the mock data source; they sign in without a password.
const demoAccounts = [
  { email: "admin@examflow.com", role: "Super Admin" },
  { email: "instructor@acme.com", role: "Instructor" },
  { email: "student1@example.com", role: "Student" },
]

export default function LoginPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const { login, isLoading, error, sessionExpired } = useAuthStore()
  const [attempted, setAttempted] = useState(false)

  async function signIn(email: string, password: string) {
    setAttempted(true)
    if (!(await login(email, password))) return

    // Return to the page the guard intercepted, if it is a safe same-site path.
    const next = safeNextPath(new URLSearchParams(window.location.search).get("next"))
    router.push(next ?? homePathFor(useAuthStore.getState().user?.role))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    void signIn(String(formData.get("email") || ""), String(formData.get("password") || ""))
  }

  return (
    <AuthLayout title={t("auth.loginTitle")} subtitle={t("auth.loginSubtitle")}>
      {sessionExpired && !attempted && (
        <div role="status" className="mb-6 flex items-start gap-2 rounded-lg bg-warning/15 p-3 text-sm text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{t("auth.sessionExpired")}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("common.email")}</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required sanitize={false} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("common.password")}</Label>
            <Link href="/forgot-password" className="text-xs text-primary hover:underline">
              {t("common.forgotPassword")}
            </Link>
          </div>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {attempted && error && (
          <p role="alert" className="text-sm text-destructive">
            {t("auth.errors." + error)}
          </p>
        )}
        <Button type="submit" className="w-full gap-2" disabled={isLoading}>
          {isLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <LogIn className="h-4 w-4" />}
          {t("common.signIn")}
        </Button>
      </form>

      {isMockMode && (
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">{t("common.demoAccounts")}</span></div>
          </div>
          <div className="mt-4 space-y-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                disabled={isLoading}
                onClick={() => void signIn(account.email, "demo")}
                className="block w-full rounded-xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
              >
                <Card className="transition-colors hover:border-primary/50">
                  <CardContent className="flex items-center justify-between p-3">
                    <div className="min-w-0">
                      <p className="dir-ltr truncate text-sm font-medium rtl:text-end">{account.email}</p>
                      <p className="text-xs text-muted-foreground">{account.role}</p>
                    </div>
                    <LogIn className="h-4 w-4 shrink-0 text-muted-foreground rtl:-scale-x-100" />
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("common.noAccount")}{" "}
        <Link href="/register" className="text-primary hover:underline font-medium">{t("common.signUp")}</Link>
      </p>
    </AuthLayout>
  )
}
