"use client"

import { Sidebar } from "./sidebar"
import { Navbar } from "./navbar"
import { useAuthStore } from "@/store/auth-store"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, hasHydrated } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    // Waiting on `hasHydrated` is what stops a signed-in user from being bounced
    // to /login whenever they refresh or open a dashboard link directly: before
    // the persisted session is read back, the store still reports "logged out".
    if (hasHydrated && !isLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, isLoading, hasHydrated, router])

  if (!hasHydrated || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      {/* No side margin here: from md up the sidebar is an in-flow flex child
          that reserves its own width, and below md it is an overlay drawer that
          should not displace the content at all. The old unconditional
          ms-[280px] pushed most of every page off the side of a phone screen.
          `min-w-0` stops a wide table from stretching the row. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className="flex-1 p-4 sm:p-5 md:p-6 lg:p-8">
          <div className="content-shell">{children}</div>
        </main>
      </div>
    </div>
  )
}
