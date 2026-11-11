"use client"

import { useEffect } from "react"
import { useAuthStore } from "@/store/auth-store"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Restores the stored session (refreshing it if it expired) and subscribes
    // to sign-in, sign-out and expiry. `init` always ends by setting
    // `hasHydrated`, so a failed restore cannot leave guarded routes spinning.
    void useAuthStore.getState().init()
  }, [])

  return <>{children}</>
}
