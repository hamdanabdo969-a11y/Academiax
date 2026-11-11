"use client"

import { useEffect } from "react"
import { useAuthStore } from "@/store/auth-store"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((s) => s.checkAuth)

  useEffect(() => {
    // Effects only run on the client and only after hydration, so by this point
    // persist has had its chance to restore the session. Setting the flag here
    // as well as in `onRehydrateStorage` means a storage read that fails or
    // never fires still releases the guarded routes instead of hanging them.
    useAuthStore.getState().setHasHydrated(true)
    checkAuth()
  }, [checkAuth])

  return <>{children}</>
}
