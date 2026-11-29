"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuthStore } from "@/store/auth-store"

export function FullPageSpinner() {
  return (
    <div className="flex h-screen items-center justify-center" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  )
}

/**
 * Renders its children only for a signed-in user. Everyone else is sent to
 * /login with the page they wanted in `?next=`, so they land back on it after
 * signing in. Because the store listens for session changes, this also covers
 * a session that expires while the page is open.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hasHydrated } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Wait for the stored session to be checked: before that the store still
    // reports "signed out" and a signed-in user would be bounced on reload.
    if (!hasHydrated || isAuthenticated) return
    router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [isAuthenticated, hasHydrated, router, pathname])

  if (!hasHydrated) return <FullPageSpinner />
  if (!isAuthenticated) return null

  return <>{children}</>
}
