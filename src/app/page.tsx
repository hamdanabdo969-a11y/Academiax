"use client"

import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { AnswerSheet } from "@/components/shared/answer-sheet"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { ClipboardList, Sparkles, Shield, BarChart3, Users, Zap, Award, ArrowRight, Check } from "lucide-react"
import { SUBSCRIPTION_PLANS } from "@/constants"
import { cn } from "@/lib/utils"

const STATS = [
  { value: "10K+", labelKey: "examsCreated" },
  { value: "50K+", labelKey: "studentsServed" },
  { value: "500+", labelKey: "institutions" },
  { value: "99.9%", labelKey: "uptime" },
]

export default function HomePage() {
  const { t, tArray, tData } = useTranslation()

  // Icons follow the exam lifecycle: build, secure, grade, analyze, manage, reward.
  // The copy for each card lives in marketing.features.items, in the same order.
  const featureIcons = [ClipboardList, Shield, Zap, BarChart3, Users, Award]
  const featureItems = tData<Array<{ title: string; description: string }>>("marketing.features.items") || []

  return (
    <MarketingLayout>
      {/* Hero: a page of ruled exam paper, copy against the margin line. */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="paper-ruled fade-b absolute inset-0" />
        <div className="container relative py-14 sm:py-20 lg:py-28">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 start-4 w-px bg-destructive/30 sm:start-6 lg:start-8"
          />
          <div className="grid items-center gap-16 ps-5 sm:ps-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
            <div className="rise-in">
              <p className="mb-6 inline-flex max-w-full items-center gap-2.5 text-sm font-medium text-muted-foreground">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/15" />
                <span>{t("marketing.hero.badge")}</span>
              </p>
              {/* Starts at text-3xl so the headline still fits a 320px screen. */}
              <h1 className="text-3xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
                {t("marketing.hero.title")}{" "}
                <mark className="mark-highlight">{t("marketing.hero.titleHighlight")}</mark>{" "}
                {t("marketing.hero.titleEnd")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
                {t("marketing.hero.description")}
              </p>
              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link href="/register">
                  <Button size="xl" className="group w-full gap-2 sm:w-auto">
                    {t("common.getStartedFree")}
                    <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline" size="xl" className="w-full sm:w-auto">
                    {t("common.bookDemo")}
                  </Button>
                </Link>
              </div>
              {/* Wraps and tightens its gap rather than overflowing on a phone. */}
              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {["noCreditCard", "freeForever", "cancelAnytime"].map((key) => (
                  <li key={key} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 shrink-0 text-success" strokeWidth={2.5} />
                    {t("marketing.hero." + key)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pb-12 pt-6 lg:py-0">
              <AnswerSheet />
            </div>
          </div>
        </div>
      </section>

      {/* Stats: set like the totals row of a mark sheet. */}
      <section className="border-y bg-card">
        <div className="container">
          {/* Two up on phones, four across from md — never a single tall column. */}
          <dl className="grid grid-cols-2 md:grid-cols-4">
            {STATS.map((stat, i) => (
              <div
                key={stat.labelKey}
                className={cn(
                  "flex flex-col-reverse gap-1 px-2 py-8 sm:px-6 sm:py-10",
                  i % 2 === 1 && "border-s",
                  i >= 2 && "max-md:border-t",
                  i === 2 && "md:border-s"
                )}
              >
                <dt className="text-sm text-muted-foreground">{t("marketing.stats." + stat.labelKey)}</dt>
                <dd className="figures dir-ltr font-display text-4xl font-medium tracking-tight rtl:text-end sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Features: numbered like questions, ruled apart rather than boxed. */}
      <section className="py-16 sm:py-24">
        <div className="container">
          <div className="mb-10 max-w-2xl sm:mb-14">
            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">{t("marketing.features.title")}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t("marketing.features.subtitle")}
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {featureItems.map((item, i) => {
              const Icon = featureIcons[i] ?? Sparkles
              return (
                <div key={item.title} className="group bg-card p-6 transition-colors duration-200 hover:bg-accent/40 sm:p-8">
                  <div className="mb-8 flex items-center justify-between">
                    <span className="figures font-mono text-xs font-medium text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/15 text-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                  </div>
                  <h3 className="mb-2 font-display text-xl font-medium tracking-tight">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t py-16 sm:py-24">
        <div className="container">
          <div className="mb-10 max-w-2xl sm:mb-14">
            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">{t("marketing.pricing.title")}</h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">{t("marketing.pricing.subtitle")}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const planFeatures = tArray("marketing.pricing.features." + plan.id) as string[]
              const planName = t("marketing.pricing." + plan.id)
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "relative flex flex-col rounded-xl border bg-card p-6 shadow-[var(--shadow-card)]",
                    plan.isPopular && "border-primary shadow-[var(--shadow-lift)] ring-1 ring-primary"
                  )}
                >
                  {plan.isPopular && (
                    // A rubber stamp, slightly off square, rather than a centred pill.
                    <div className="absolute -top-3 end-5 rotate-2 whitespace-nowrap rounded-[3px] border-[1.5px] border-destructive bg-card px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-destructive">
                      {t("marketing.pricing.mostPopular")}
                    </div>
                  )}
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{planName}</h3>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="figures dir-ltr font-display text-5xl font-medium tracking-tight">${plan.price}</span>
                    <span className="text-sm text-muted-foreground">/{t("marketing.pricing.monthly")}</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-3 border-t border-dashed pt-6">
                    {(planFeatures.length > 0 ? planFeatures : plan.features).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={2.5} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/register" className="mt-8 block">
                    <Button className="w-full" variant={plan.isPopular ? "default" : "outline"}>
                      {t("marketing.pricing.getStarted")}
                    </Button>
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA: the one block of solid ink on the page. */}
      <section className="pb-16 sm:pb-24">
        <div className="container">
          <div className="relative overflow-hidden rounded-2xl bg-ink px-6 py-14 text-ink-foreground sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="paper-ruled absolute inset-0 [--rule-color:hsl(var(--ink-panel-foreground)/0.06)]"
            />
            <div className="relative max-w-2xl">
              <h2 className="text-3xl font-medium tracking-tight sm:text-5xl">{t("marketing.cta.title")}</h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-foreground/75 sm:text-lg">
                {t("marketing.cta.description")}
              </p>
              <div className="mt-8">
                <Link href="/register" className="inline-block w-full sm:w-auto">
                  <Button
                    size="xl"
                    className="group w-full gap-2 bg-ink-foreground text-ink hover:bg-ink-foreground/90 focus-visible:ring-ink-foreground focus-visible:ring-offset-ink sm:w-auto"
                  >
                    {t("marketing.cta.button")}
                    <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
