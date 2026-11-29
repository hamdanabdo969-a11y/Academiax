"use client"

import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { Compass, FileQuestion, LifeBuoy, LayoutDashboard, Home } from "lucide-react"

const SUGGESTIONS = [
  { href: "/", icon: Home, key: "errors.notFound.linkHome" },
  { href: "/features", icon: Compass, key: "errors.notFound.linkFeatures" },
  { href: "/student/dashboard", icon: LayoutDashboard, key: "errors.notFound.linkDashboard" },
  { href: "/help", icon: LifeBuoy, key: "errors.notFound.linkHelp" },
]

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <MarketingLayout>
      <section className="py-16 sm:py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <FileQuestion className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">404</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              {t("errors.notFound.heading")}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              {t("errors.notFound.description")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href="/" className="sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">{t("common.backToHome")}</Button>
              </Link>
              <Link href="/contact" className="sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  {t("marketing.footer.contact")}
                </Button>
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-3xl">
            <h2 className="mb-4 text-center text-sm font-medium text-muted-foreground">
              {t("errors.notFound.helpfulLinks")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SUGGESTIONS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary/50 hover:bg-accent"
                >
                  <item.icon className="h-5 w-5 shrink-0 text-primary" />
                  <span className="text-sm font-medium">{t(item.key)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
