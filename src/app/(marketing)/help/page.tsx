"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { useTranslation } from "@/hooks/use-translation"
import {
  Search,
  LifeBuoy,
  UserCog,
  CreditCard,
  FileText,
  ShieldCheck,
  Wrench,
  Mail,
  MessageSquare,
  BookOpen,
  ChevronRight,
} from "lucide-react"

const CATEGORY_ICONS = [UserCog, FileText, CreditCard, ShieldCheck, Wrench, LifeBuoy]

type Category = {
  title: string
  description: string
  articles: string[]
}

export default function HelpPage() {
  const { t, tData } = useTranslation()
  const [query, setQuery] = useState("")

  const categories = tData<Category[]>("marketing.help.categories") || []
  const popular = tData<string[]>("marketing.help.popularArticles") || []

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return categories

    return categories
      .map((category) => ({
        ...category,
        articles: category.articles.filter((a) => a.toLowerCase().includes(q)),
      }))
      .filter(
        (category) =>
          category.articles.length > 0 ||
          category.title.toLowerCase().includes(q) ||
          category.description.toLowerCase().includes(q)
      )
  }, [query, categories])

  return (
    <MarketingLayout>
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <LifeBuoy className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              {t("marketing.help.title")}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              {t("marketing.help.subtitle")}
            </p>

            <div className="relative mx-auto mt-8 max-w-xl">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("marketing.help.searchPlaceholder")}
                className="h-11 ps-9"
                aria-label={t("marketing.help.searchPlaceholder")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Popular articles — hidden while searching so results stay the focus. */}
      {!query && popular.length > 0 && (
        <section className="pb-14 sm:pb-16">
          <div className="container">
            <h2 className="mb-4 text-lg font-semibold">{t("marketing.help.popularTitle")}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {popular.map((article, i) => (
                <Link
                  key={i}
                  href="/docs"
                  className="flex items-start gap-3 rounded-xl border p-4 transition-colors hover:border-primary/50 hover:bg-accent"
                >
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm font-medium">{article}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-14 sm:pb-16 lg:pb-20">
        <div className="container">
          <h2 className="mb-6 text-lg font-semibold">{t("marketing.help.categoriesTitle")}</h2>

          {results.length === 0 ? (
            <Card className="mx-auto max-w-xl">
              <CardContent className="p-0">
                <EmptyState
                  icon={<Search className="h-12 w-12" />}
                  title={t("common.noResults")}
                  description={t("marketing.help.noResultsDescription")}
                  action={<Button variant="outline" onClick={() => setQuery("")}>{t("common.cancel")}</Button>}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((category, i) => {
                const Icon = CATEGORY_ICONS[i % CATEGORY_ICONS.length]
                return (
                  <Card key={i} className="flex flex-col transition-colors hover:border-primary/50">
                    <CardContent className="flex flex-1 flex-col p-6">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="font-semibold">{category.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
                      <ul className="mt-4 flex-1 space-y-2">
                        {category.articles.map((article, j) => (
                          <li key={j}>
                            <Link
                              href="/docs"
                              className="flex items-start gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" />
                              <span>{article}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section className="border-t py-14 sm:py-16">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t("marketing.help.contactTitle")}
            </h2>
            <p className="mt-3 text-muted-foreground">{t("marketing.help.contactDescription")}</p>
          </div>
          <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
            <Link href="/contact">
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("marketing.help.emailSupport")}</p>
                    <p className="text-sm text-muted-foreground">{t("marketing.help.emailSupportDesc")}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/faq">
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <MessageSquare className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t("marketing.footer.faq")}</p>
                    <p className="text-sm text-muted-foreground">{t("marketing.help.faqDesc")}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
