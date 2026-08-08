"use client"

import { useEffect } from "react"
import { useLanguageStore } from "@/store/language-store"
import { getLanguageConfig, isRTL } from "@/i18n/config"

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useLanguageStore((s) => s.language)

  useEffect(() => {
    const config = getLanguageConfig(language)

    document.documentElement.lang = language
    document.documentElement.dir = config.dir

    if (isRTL(language)) {
      document.documentElement.classList.add("rtl")
    } else {
      document.documentElement.classList.remove("rtl")
    }
  }, [language])

  return <>{children}</>
}
