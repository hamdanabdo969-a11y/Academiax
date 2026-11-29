"use client"

import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useTranslation } from "@/hooks/use-translation"
import { Target, Heart, Shield, Users, Globe, Sparkles, ArrowRight } from "lucide-react"

const VALUE_ICONS = [Target, Heart, Shield, Users, Globe, Sparkles]

const MILESTONES = [
  { value: "2019", key: "founded" },
  { value: "500+", key: "institutions" },
  { value: "50K+", key: "learners" },
  { value: "32", key: "countries" },
]

export default function AboutPage() {
  const { t, tData } = useTranslation()

  const values = tData<Array<{ title: string; description: string }>>("marketing.about.values") || []
  const team = tData<Array<{ name: string; role: string; bio: string }>>("marketing.about.team") || []

  return (
    <MarketingLayout>
      {/* Intro */}
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              {t("marketing.about.title")}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:mt-6 sm:text-lg">
              {t("marketing.about.subtitle")}
            </p>
          </div>
        </div>
      </section>

      {/* Mission & story */}
      <section className="pb-14 sm:pb-16 lg:pb-20">
        <div className="container">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-xl font-semibold sm:text-2xl">{t("marketing.about.missionTitle")}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {t("marketing.about.missionBody")}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-xl font-semibold sm:text-2xl">{t("marketing.about.storyTitle")}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {t("marketing.about.storyBody")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="border-y py-12 sm:py-14">
        <div className="container">
          <div className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
            {MILESTONES.map((item) => (
              <div key={item.key}>
                <p className="text-3xl font-bold text-primary sm:text-4xl">{item.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("marketing.about.milestones." + item.key)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="mb-10 text-center sm:mb-12">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t("marketing.about.valuesTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              {t("marketing.about.valuesSubtitle")}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, i) => {
              const Icon = VALUE_ICONS[i % VALUE_ICONS.length]
              return (
                <div key={i} className="rounded-xl border p-6 transition-colors hover:border-primary/50">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 font-semibold">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="border-t py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="mb-10 text-center sm:mb-12">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("marketing.about.teamTitle")}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{t("marketing.about.teamSubtitle")}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, i) => (
              <Card key={i}>
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
                    {member.name.charAt(0)}
                  </div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-primary">{member.role}</p>
                  <p className="mt-3 text-sm text-muted-foreground">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t py-14 sm:py-16 lg:py-20">
        <div className="container text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("marketing.about.ctaTitle")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{t("marketing.about.ctaDescription")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/careers">
              <Button size="lg" className="w-full gap-2 sm:w-auto">
                {t("marketing.footer.careers")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                {t("marketing.footer.contact")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
