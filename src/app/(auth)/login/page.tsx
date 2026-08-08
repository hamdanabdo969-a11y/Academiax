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
import { LogIn } from "lucide-react"

const demoAccounts = [
  { email: "admin@examflow.com", role: "Super Admin" },
  { email: "instructor@acme.com", role: "Instructor" },
  { email: "student1@example.com", role: "Student" },
]

export default function LoginPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const { login, isLoading } = useAuthStore()
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    const success = await login(email, password)
    if (success) {
      const user = useAuthStore.getState().user
      const role = user?.role?.toLowerCase() || ""
      if (role === "super_admin" || role === "organization_owner") router.push("/admin/dashboard")
      else if (role === "instructor" || role === "assistant_instructor") router.push("/instructor/dashboard")
      else router.push("/student/dashboard")
    } else {
      setError(t("common.invalidCredentials"))
    }
  }

  return (
    <AuthLayout title={t("auth.loginTitle")} subtitle={t("auth.loginSubtitle")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("common.email")}</Label>
          <Input id="email" name="email" type="email" placeholder="you@example.com" required />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("common.password")}</Label>
            <Link href="/forgot-password" className="text-xs text-primary hover:underline">
              {t("common.forgotPassword")}
            </Link>
          </div>
          <Input id="password" name="password" type="password" placeholder="Enter your password" required />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full gap-2" disabled={isLoading}>
          {isLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <LogIn className="h-4 w-4" />}
          {t("common.signIn")}
        </Button>
      </form>

      <div className="mt-6">
        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">{t("common.demoAccounts")}</span></div>
        </div>
        <div className="mt-4 space-y-2">
          {demoAccounts.map((account) => (
            <Card key={account.email} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => login(account.email, "password")}>
              <CardContent className="p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{account.email}</p>
                  <p className="text-xs text-muted-foreground">{account.role}</p>
                </div>
                <LogIn className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("common.noAccount")}{" "}
        <Link href="/register" className="text-primary hover:underline font-medium">{t("common.signUp")}</Link>
      </p>
    </AuthLayout>
  )
}
