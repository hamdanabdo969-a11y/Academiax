"use client"

import Link from "next/link"
import { APP_NAME } from "@/constants"
import { GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { LanguageToggle } from "@/components/shared/language-toggle"
import { useTranslation } from "@/hooks/use-translation"

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <GraduationCap className="h-6 w-6 text-primary" />
            {APP_NAME}
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("marketing.footer.features")}</Link>
            <Link href="/pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("marketing.footer.pricing")}</Link>
            <Link href="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("marketing.footer.blog")}</Link>
            <Link href="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("marketing.footer.contact")}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">{t("common.logIn")}</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">{t("common.getStarted")}</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t py-8">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-3">{APP_NAME}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about">{t("marketing.footer.about")}</Link></li>
                <li><Link href="/blog">{t("marketing.footer.blog")}</Link></li>
                <li><Link href="/careers">{t("marketing.footer.careers")}</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3">{t("marketing.footer.product")}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/features">{t("marketing.footer.features")}</Link></li>
                <li><Link href="/pricing">{t("marketing.footer.pricing")}</Link></li>
                <li><Link href="/docs">{t("marketing.footer.documentation")}</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3">{t("marketing.footer.support")}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/help">{t("marketing.footer.helpCenter")}</Link></li>
                <li><Link href="/contact">{t("marketing.footer.contact")}</Link></li>
                <li><Link href="/faq">{t("marketing.footer.faq")}</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3">{t("marketing.footer.legal")}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy">{t("marketing.footer.privacy")}</Link></li>
                <li><Link href="/terms">{t("marketing.footer.terms")}</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {APP_NAME}. {t("common.allRightsReserved")}
          </div>
        </div>
      </footer>
    </div>
  )
}
