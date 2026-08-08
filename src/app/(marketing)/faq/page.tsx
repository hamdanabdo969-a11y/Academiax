"use client"

import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/hooks/use-translation"

export default function FAQPage() {
  const { t, tData } = useTranslation()
  const faqs = tData<Array<{ q: string; a: string }>>("marketing.faq.items") || []

  return (
    <MarketingLayout>
      <section className="py-20">
        <div className="container max-w-3xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight">{t("marketing.faq.title")}</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("marketing.faq.subtitle")}
            </p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle className="text-base">{faq.q}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
