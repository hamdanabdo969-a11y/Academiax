"use client"

import { useCallback } from "react"
import { useLanguageStore } from "@/store/language-store"
import en from "@/i18n/locales/en.json"
import ar from "@/i18n/locales/ar.json"
import fr from "@/i18n/locales/fr.json"
import de from "@/i18n/locales/de.json"
import type { LanguageCode } from "@/i18n/config"
import { getLanguageConfig } from "@/i18n/config"

const translations: Record<LanguageCode, Record<string, unknown>> = {
  en: en as Record<string, unknown>,
  ar: ar as Record<string, unknown>,
  fr: fr as Record<string, unknown>,
  de: de as Record<string, unknown>,
}

type TranslationValue = string | string[] | Record<string, unknown> | unknown[]

export function useTranslation() {
  const language = useLanguageStore((s) => s.language)

  const t = useCallback(
    (path: string): string => {
      const keys = path.split(".")
      let result: TranslationValue | undefined = translations[language]

      for (const key of keys) {
        if (result && typeof result === "object" && !Array.isArray(result)) {
          result = (result as Record<string, TranslationValue>)[key]
        } else {
          return path
        }
      }

      if (typeof result === "string") {
        return result
      }

      if (Array.isArray(result)) {
        return (result as string[]).join(", ")
      }

      return path
    },
    [language]
  )

  const tArray = useCallback(
    (path: string): string[] => {
      const keys = path.split(".")
      let result: TranslationValue | undefined = translations[language]

      for (const key of keys) {
        if (result && typeof result === "object" && !Array.isArray(result)) {
          result = (result as Record<string, TranslationValue>)[key]
        } else {
          return []
        }
      }

      if (Array.isArray(result)) {
        return result as string[]
      }

      return []
    },
    [language]
  )

  const tObject = useCallback(
    (path: string): Record<string, unknown> => {
      const keys = path.split(".")
      let result: TranslationValue | undefined = translations[language]

      for (const key of keys) {
        if (result && typeof result === "object" && !Array.isArray(result)) {
          result = (result as Record<string, TranslationValue>)[key]
        } else {
          return {}
        }
      }

      if (typeof result === "object" && !Array.isArray(result) && result !== null) {
        return result as Record<string, unknown>
      }

      return {}
    },
    [language]
  )

  const tData = useCallback(
    <T = unknown>(path: string): T | undefined => {
      const keys = path.split(".")
      let result: TranslationValue | undefined = translations[language]

      for (const key of keys) {
        if (result && typeof result === "object") {
          result = (result as Record<string, TranslationValue>)[key]
        } else {
          return undefined
        }
      }

      return result as T | undefined
    },
    [language]
  )

  const dir = getLanguageConfig(language).dir
  const locale = language

  return { t, tArray, tObject, tData, language, dir, locale }
}
