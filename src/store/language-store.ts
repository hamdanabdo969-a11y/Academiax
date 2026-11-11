import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { LanguageCode } from "@/i18n/config"
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY } from "@/i18n/config"

interface LanguageState {
  language: LanguageCode
  setLanguage: (language: LanguageCode) => void
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      setLanguage: (language) => set({ language }),
    }),
    {
      name: LANGUAGE_STORAGE_KEY,
      partialize: (state) => ({ language: state.language }),
    }
  )
)
