"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { canAccessArea, homePathFor, type Area } from "@/lib/access"
import { useAuthStore } from "@/store/auth-store"

/**
 * Renders its children only when the signed-in role may open `area`; anyone
 * else is sent to their own dashboard. Must sit inside ProtectedRoute, which
 * guarantees a user is present.
 *
 * This is navigation, not security: the rows behind each page are protected by
 * Row Level Security whether or not this component runs.
 */
export function RoleRoute({ area, children }: { area: Area; children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user)
  const router = useRouter()
  const allowed = canAccessArea(user?.role, area)

  useEffect(() => {
    if (user && !allowed) router.replace(homePathFor(user.role))
  }, [user, allowed, router])

  if (!allowed) return null

  return <>{children}</>
}
