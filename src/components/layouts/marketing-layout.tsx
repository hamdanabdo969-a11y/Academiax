"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { APP_NAME } from "@/constants"
import { Menu, X } from "lucide-react"
import { Brand } from "@/components/shared/brand-mark"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { LanguageToggle } from "@/components/shared/language-toggle"
import { useTranslation } from "@/hooks/use-translation"
import { cn } from "@/lib/utils"

const PRIMARY_NAV = [
  { href: "/features", key: "marketing.footer.features" },
  { href: "/pricing", key: "marketing.footer.pricing" },
  { href: "/blog", key: "marketing.footer.blog" },
  { href: "/docs", key: "marketing.footer.documentation" },
  { href: "/contact", key: "marketing.footer.contact" },
]

const FOOTER_SECTIONS = [
  {
    titleKey: null,
    links: [
      { href: "/about", key: "marketing.footer.about" },
      { href: "/blog", key: "marketing.footer.blog" },
      { href: "/careers", key: "marketing.footer.careers" },
    ],
  },
  {
    titleKey: "marketing.footer.product",
    links: [
      { href: "/features", key: "marketing.footer.features" },
      { href: "/pricing", key: "marketing.footer.pricing" },
      { href: "/docs", key: "marketing.footer.documentation" },
    ],
  },
  {
    titleKey: "marketing.footer.support",
    links: [
      { href: "/help", key: "marketing.footer.helpCenter" },
      { href: "/contact", key: "marketing.footer.contact" },
      { href: "/faq", key: "marketing.footer.faq" },
    ],
  },
  {
    titleKey: "marketing.footer.legal",
    links: [
      { href: "/privacy", key: "marketing.footer.privacy" },
      { href: "/terms", key: "marketing.footer.terms" },
    ],
  },
]

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const pathname = usePathname()
  // The panel is open only on the route it was opened on, so navigating
  // dismisses it without an effect having to reset state.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null)
  const menuOpen = openOnPath === pathname
  const setMenuOpen = useCallback(
    (next: boolean | ((open: boolean) => boolean)) =>
      setOpenOnPath((current) => {
        const open = current === pathname
        return (typeof next === "function" ? next(open) : next) ? pathname : null
      }),
    [pathname]
  )

  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [menuOpen, setMenuOpen])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="container flex h-16 items-center justify-between gap-2">
          <Link href="/" className="flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
            <Brand />
          </Link>

          {/* Desktop navigation. Appears from lg up, where there is room for it
              alongside the language, theme and account controls. */}
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  // The current page is underlined in pen, not just darkened, so
                  // the state does not depend on telling two greys apart.
                  "relative py-1 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-[0_50%] after:rounded-full after:bg-primary after:transition-transform after:duration-200 hover:text-foreground rtl:after:origin-[100%_50%]",
                  pathname === item.href
                    ? "text-foreground after:scale-x-100"
                    : "text-muted-foreground after:scale-x-0 hover:after:scale-x-100"
                )}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <LanguageToggle />
            <ThemeToggle />

            {/* Auth buttons collapse into the mobile panel below sm. */}
            <Link href="/login" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">{t("common.logIn")}</Button>
            </Link>
            <Link href="/register" className="hidden sm:inline-flex">
              <Button size="sm">{t("common.getStarted")}</Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="marketing-mobile-nav"
              aria-label={menuOpen ? t("common.close") : t("sidebar.openMenu")}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile / tablet navigation panel. Before this existed the site had no
            navigation at all under the md breakpoint. */}
        <div
          id="marketing-mobile-nav"
          hidden={!menuOpen}
          className="border-t bg-background lg:hidden"
        >
          <nav className="container flex flex-col py-3">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-2 py-3 text-base font-medium transition-colors hover:bg-accent",
                  pathname === item.href ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t pt-3 sm:hidden">
              <Link href="/login">
                <Button variant="outline" className="w-full">{t("common.logIn")}</Button>
              </Link>
              <Link href="/register">
                <Button className="w-full">{t("common.getStarted")}</Button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t bg-card py-10 md:py-14">
        <div className="container">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:grid-cols-4">
            {FOOTER_SECTIONS.map((section, i) => (
              <div key={i}>
                <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {section.titleKey ? t(section.titleKey) : APP_NAME}
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="transition-colors hover:text-foreground">
                        {t(link.key)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t pt-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <Brand className="text-foreground" />
            <p>
              &copy; {new Date().getFullYear()} {APP_NAME}. {t("common.allRightsReserved")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
