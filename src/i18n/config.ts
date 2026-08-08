export const LANGUAGES = [
  { code: "en", label: "English", dir: "ltr" as const },
  { code: "ar", label: "العربية", dir: "rtl" as const },
  { code: "fr", label: "Français", dir: "ltr" as const },
  { code: "de", label: "Deutsch", dir: "ltr" as const },
]

export type LanguageCode = (typeof LANGUAGES)[number]["code"]

export const DEFAULT_LANGUAGE: LanguageCode = "en"

export function getLanguageConfig(code: string) {
  return LANGUAGES.find((lang) => lang.code === code) || LANGUAGES[0]
}

export function isRTL(code: string): boolean {
  return getLanguageConfig(code).dir === "rtl"
}
