"use client"

import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { GraduationCap, Sparkles, Shield, BarChart3, Users, Zap, ChevronRight, Star, ArrowRight, CheckCircle2 } from "lucide-react"
import { SUBSCRIPTION_PLANS } from "@/constants"

export default function HomePage() {
  const { t, tArray } = useTranslation()

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
        <div className="container relative">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1 text-sm mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>{t("marketing.hero.badge")}</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              {t("marketing.hero.title")}{" "}
              <span className="text-primary">{t("marketing.hero.titleHighlight")}</span>{" "}
              {t("marketing.hero.titleEnd")}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto">
              {t("marketing.hero.description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/register">
                <Button size="xl" className="gap-2">
                  {t("common.getStartedFree")} <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="xl">
                  {t("common.bookDemo")}
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-success" /> {t("marketing.hero.noCreditCard")}</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-success" /> {t("marketing.hero.freeForever")}</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-success" /> {t("marketing.hero.cancelAnytime")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">{t("marketing.features.title")}</h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("marketing.features.subtitle")}
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: GraduationCap, key: "0" },
              { icon: Zap, key: "1" },
              { icon: Shield, key: "2" },
              { icon: BarChart3, key: "3" },
              { icon: Users, key: "4" },
              { icon: Star, key: "5" },
            ].map((feature, i) => {
              const items = t("marketing.features.items") as unknown as { title: string; description: string }[]
              const item = (Array.isArray(items) ? items : [])[i] || { title: "", description: "" }
              return (
                <div key={i} className="group rounded-xl border p-6 transition-colors hover:border-primary/50">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y py-16">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4 text-center">
            {[
              { value: "10K+", labelKey: "examsCreated" },
              { value: "50K+", labelKey: "studentsServed" },
              { value: "500+", labelKey: "institutions" },
              { value: "99.9%", labelKey: "uptime" },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{t("marketing.stats." + stat.labelKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">{t("marketing.pricing.title")}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{t("marketing.pricing.subtitle")}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const planFeatures = tArray("marketing.pricing.features." + plan.id) as string[]
              const planName = t("marketing.pricing." + plan.id)
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-xl border p-6 ${plan.isPopular ? "border-primary shadow-lg" : ""}`}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                      {t("marketing.pricing.mostPopular")}
                    </div>
                  )}
                  <h3 className="text-lg font-semibold">{planName}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold">${plan.price}</span>
                    <span className="text-sm text-muted-foreground">/{t("marketing.pricing.monthly")}</span>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {(planFeatures.length > 0 ? planFeatures : plan.features).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/register" className="mt-6 block">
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

      {/* CTA Section */}
      <section className="border-y py-20">
        <div className="container text-center">
          <h2 className="text-3xl font-bold tracking-tight">{t("marketing.cta.title")}</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
            {t("marketing.cta.description")}
          </p>
          <div className="mt-8">
            <Link href="/register">
              <Button size="xl" className="gap-2">
                {t("marketing.cta.button")} <ChevronRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
