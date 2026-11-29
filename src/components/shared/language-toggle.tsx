"use client"

import { LANGUAGES } from "@/i18n/config"
import { useLanguageStore } from "@/store/language-store"
import { useTranslation } from "@/hooks/use-translation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Check, Languages } from "lucide-react"

export function LanguageToggle() {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguageStore()
  const current = LANGUAGES.find((l) => l.code === language)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title={`${t("sidebar.switchLanguage")}: ${current?.nativeLabel}`}
          aria-label={t("sidebar.switchLanguage")}
          className="shrink-0"
        >
          <Languages className="h-4 w-4" />
          <span className="sr-only">{t("sidebar.switchLanguage")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            className="justify-between gap-3"
          >
            {/* Each option renders in its own script direction so Arabic reads
                correctly even while the UI is still in English. */}
            <span dir={lang.dir} className={language === lang.code ? "font-semibold" : ""}>
              {lang.nativeLabel}
            </span>
            {language === lang.code && <Check className="h-4 w-4 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
