export const LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English", dir: "ltr" as const },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", dir: "rtl" as const },
  { code: "fr", label: "French", nativeLabel: "Français", dir: "ltr" as const },
  { code: "de", label: "German", nativeLabel: "Deutsch", dir: "ltr" as const },
]

export type LanguageCode = (typeof LANGUAGES)[number]["code"]

export const DEFAULT_LANGUAGE: LanguageCode = "en"

/** Key zustand's persist middleware uses for the language store. */
export const LANGUAGE_STORAGE_KEY = "examflow-language"

/** Kept as a plain array so it can be inlined into the pre-hydration script. */
export const RTL_LANGUAGES: string[] = LANGUAGES.filter((l) => l.dir === "rtl").map((l) => l.code)

export function getLanguageConfig(code: string) {
  return LANGUAGES.find((lang) => lang.code === code) || LANGUAGES[0]
}

export function isRTL(code: string): boolean {
  return getLanguageConfig(code).dir === "rtl"
}

export function isSupportedLanguage(code: string): code is LanguageCode {
  return LANGUAGES.some((lang) => lang.code === code)
}
