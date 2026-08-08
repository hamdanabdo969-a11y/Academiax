"use client"

import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { CheckCircle2 } from "lucide-react"
import { SUBSCRIPTION_PLANS } from "@/constants"

export default function PricingPage() {
  const { t } = useTranslation()

  return (
    <MarketingLayout>
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight">{t("marketing.pricing.title")}</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("marketing.pricing.subtitle")}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <div key={plan.id} className={`relative rounded-xl border p-6 ${plan.isPopular ? "border-primary shadow-lg ring-1 ring-primary" : ""}`}>
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    {t("marketing.pricing.mostPopular")}
                  </div>
                )}
                <h3 className="text-lg font-semibold">{t("marketing.pricing." + plan.id)}</h3>
                <p className="text-sm text-muted-foreground mt-1">{plan.tier}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-sm text-muted-foreground">/{t("marketing.pricing.monthly")}</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/register" className="mt-6 block">
                  <Button className="w-full" variant={plan.isPopular ? "default" : "outline"}>
                    {plan.price === 0 ? t("common.getStartedFree") : t("marketing.pricing.getStarted")}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
