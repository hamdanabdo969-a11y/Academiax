"use client"

import { useEffect } from "react"
import { useLanguageStore } from "@/store/language-store"
import { getLanguageConfig, isRTL } from "@/i18n/config"

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useLanguageStore((s) => s.language)

  useEffect(() => {
    const config = getLanguageConfig(language)
    const root = document.documentElement

    root.lang = language
    root.dir = config.dir
    // Kept for any styling that still keys off the class; `dir` is the source of truth.
    root.classList.toggle("rtl", isRTL(language))
  }, [language])

  return <>{children}</>
}
