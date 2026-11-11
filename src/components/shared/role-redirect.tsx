"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/auth-store"
import { getRoleSegment } from "@/constants"
import { useTranslation } from "@/hooks/use-translation"

/**
 * Sends a bare path such as /profile to the signed-in role's own version of it
 * (/student/profile, /instructor/profile, /admin/profile). These paths were
 * linked from the navbar but had no page behind them, so they returned 404.
 */
export function RoleRedirect({ page }: { page: "profile" | "settings" | "notifications" }) {
  const router = useRouter()
  const { t } = useTranslation()
  const { user, isLoading, hasHydrated } = useAuthStore()

  useEffect(() => {
    // Redirecting before the session is restored would send every visitor to
    // the student section regardless of their actual role.
    if (!hasHydrated || isLoading) return
    router.replace(`/${getRoleSegment(user?.role)}/${page}`)
  }, [router, user, isLoading, hasHydrated, page])

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
    </div>
  )
}
