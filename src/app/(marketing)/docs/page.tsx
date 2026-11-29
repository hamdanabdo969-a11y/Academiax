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
  Rocket,
  FileText,
  Users,
  BarChart3,
  Plug,
  ShieldCheck,
  ChevronRight,
  BookOpen,
} from "lucide-react"

const SECTION_ICONS = [Rocket, FileText, Users, BarChart3, Plug, ShieldCheck]

type DocSection = {
  title: string
  description: string
  articles: string[]
}

export default function DocsPage() {
  const { t, tData } = useTranslation()
  const [query, setQuery] = useState("")

  const sections = tData<DocSection[]>("marketing.docs.sections") || []

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sections

    return sections
      .map((section) => ({
        ...section,
        articles: section.articles.filter((a) => a.toLowerCase().includes(q)),
      }))
      .filter(
        (section) =>
          section.articles.length > 0 ||
          section.title.toLowerCase().includes(q) ||
          section.description.toLowerCase().includes(q)
      )
  }, [query, sections])

  return (
    <MarketingLayout>
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <BookOpen className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              {t("marketing.docs.title")}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              {t("marketing.docs.subtitle")}
            </p>

            <div className="relative mx-auto mt-8 max-w-xl">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("marketing.docs.searchPlaceholder")}
                className="h-11 ps-9"
                aria-label={t("marketing.docs.searchPlaceholder")}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="pb-14 sm:pb-16 lg:pb-20">
        <div className="container">
          {results.length === 0 ? (
            <Card className="mx-auto max-w-xl">
              <CardContent className="p-0">
                <EmptyState
                  icon={<Search className="h-12 w-12" />}
                  title={t("common.noResults")}
                  description={t("marketing.docs.noResultsDescription")}
                  action={<Button variant="outline" onClick={() => setQuery("")}>{t("common.cancel")}</Button>}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((section, i) => {
                const Icon = SECTION_ICONS[i % SECTION_ICONS.length]
                return (
                  <Card key={i} className="flex flex-col transition-colors hover:border-primary/50">
                    <CardContent className="flex flex-1 flex-col p-6">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <h2 className="font-semibold">{section.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
                      <ul className="mt-4 flex-1 space-y-2">
                        {section.articles.map((article, j) => (
                          <li key={j}>
                            <Link
                              href="/help"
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
        <div className="container text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("marketing.docs.needHelpTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            {t("marketing.docs.needHelpDescription")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/help">
              <Button size="lg" className="w-full sm:w-auto">{t("marketing.footer.helpCenter")}</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                {t("marketing.docs.contactSupport")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
