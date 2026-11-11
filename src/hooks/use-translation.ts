"use client"

import { useCallback, useMemo } from "react"
import { useLanguageStore } from "@/store/language-store"
import en from "@/i18n/locales/en.json"
import ar from "@/i18n/locales/ar.json"
import fr from "@/i18n/locales/fr.json"
import de from "@/i18n/locales/de.json"
import type { LanguageCode } from "@/i18n/config"
import { DEFAULT_LANGUAGE, getLanguageConfig } from "@/i18n/config"
import { sanitizeInput } from "@/lib/security"

const translations: Record<LanguageCode, Record<string, unknown>> = {
  en: en as Record<string, unknown>,
  ar: ar as Record<string, unknown>,
  fr: fr as Record<string, unknown>,
  de: de as Record<string, unknown>,
}

type TranslationValue = string | string[] | Record<string, unknown> | unknown[]

/** Walks a dot path through one locale bundle. Returns undefined if any hop is missing. */
function lookup(bundle: Record<string, unknown> | undefined, path: string): TranslationValue | undefined {
  if (!bundle) return undefined

  let result: TranslationValue | undefined = bundle

  for (const key of path.split(".")) {
    if (result && typeof result === "object") {
      result = (result as Record<string, TranslationValue>)[key]
    } else {
      return undefined
    }
  }

  return result
}

/**
 * Resolves `path` in the active locale and falls back to English when the key is
 * absent or empty, so a gap in one translation file degrades to readable English
 * instead of leaking a raw key like "marketing.hero.title" into the page.
 */
function resolve(language: LanguageCode, path: string): TranslationValue | undefined {
  const primary = lookup(translations[language], path)
  if (primary !== undefined && primary !== "") return primary

  if (language !== DEFAULT_LANGUAGE) {
    const fallback = lookup(translations[DEFAULT_LANGUAGE], path)
    if (fallback !== undefined && fallback !== "") return fallback
  }

  return primary
}

/** Replaces `{name}` placeholders, e.g. t("x.questionOf", { current: 2, total: 10 }). */
function interpolate(value: string, params?: Record<string, string | number>): string {
  if (!params) return value

  return value.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (key in params) {
      return sanitizeInput(String(params[key]))
    }
    return match
  })
}

export function useTranslation() {
  const language = useLanguageStore((s) => s.language)

  const t = useCallback(
    (path: string, params?: Record<string, string | number>): string => {
      const result = resolve(language, path)

      if (typeof result === "string") return interpolate(result, params)
      if (Array.isArray(result)) return (result as string[]).join(", ")

      // Nothing usable in either locale: surface the last path segment rather
      // than the full dotted key, which reads far better if it ever ships.
      return path.split(".").pop() || path
    },
    [language]
  )

  const tArray = useCallback(
    (path: string): string[] => {
      const result = resolve(language, path)
      return Array.isArray(result) ? (result as string[]) : []
    },
    [language]
  )

  const tObject = useCallback(
    (path: string): Record<string, unknown> => {
      const result = resolve(language, path)

      if (typeof result === "object" && !Array.isArray(result) && result !== null) {
        return result as Record<string, unknown>
      }

      return {}
    },
    [language]
  )

  const tData = useCallback(
    <T = unknown>(path: string): T | undefined => resolve(language, path) as T | undefined,
    [language]
  )

  const { dir } = getLanguageConfig(language)

  /** Locale-aware formatters, memoised because `Intl` construction is not cheap. */
  const format = useMemo(() => {
    const numberFormat = new Intl.NumberFormat(language)
    const dateFormat = new Intl.DateTimeFormat(language, { dateStyle: "medium" })

    return {
      number: (value: number) => numberFormat.format(value),
      date: (value: Date | string | number) => dateFormat.format(new Date(value)),
    }
  }, [language])

  return { t, tArray, tObject, tData, format, language, dir, locale: language, isRTL: dir === "rtl" }
}
