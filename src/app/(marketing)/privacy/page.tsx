"use client"

import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { useTranslation } from "@/hooks/use-translation"

export default function PrivacyPage() {
  const { t, tData } = useTranslation()
  const sections = tData<Array<{ heading: string; content: string }>>("marketing.privacy.sections") || []

  return (
    <MarketingLayout>
      <section className="py-20">
        <div className="container max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight mb-8">{t("marketing.privacy.title")}</h1>
          <div className="prose prose-sm max-w-none space-y-4">
            <p>{t("marketing.privacy.lastUpdated")}</p>
            {sections.map((section, i) => (
              <div key={i}>
                <h2 className="text-xl font-semibold mt-6">{section.heading}</h2>
                <p className="text-muted-foreground">{section.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
