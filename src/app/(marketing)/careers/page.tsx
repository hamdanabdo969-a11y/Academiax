"use client"

import { useState } from "react"
import Link from "next/link"
import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { useTranslation } from "@/hooks/use-translation"
import {
  Briefcase,
  MapPin,
  Clock,
  Heart,
  GraduationCap,
  Globe,
  Coins,
  Laptop,
  ArrowRight,
} from "lucide-react"

const PERK_ICONS = [Globe, Heart, GraduationCap, Coins, Laptop, Clock]

type Role = {
  title: string
  team: string
  location: string
  type: string
  description: string
}

export default function CareersPage() {
  const { t, tData } = useTranslation()
  const [team, setTeam] = useState<string>("all")

  const perks = tData<Array<{ title: string; description: string }>>("marketing.careers.perks") || []
  const roles = tData<Role[]>("marketing.careers.roles") || []

  const teams = ["all", ...Array.from(new Set(roles.map((r) => r.team)))]
  const visibleRoles = team === "all" ? roles : roles.filter((r) => r.team === team)

  return (
    <MarketingLayout>
      {/* Intro */}
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Briefcase className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              {t("marketing.careers.title")}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:mt-6 sm:text-lg">
              {t("marketing.careers.subtitle")}
            </p>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-y py-14 sm:py-16">
        <div className="container">
          <h2 className="mb-10 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            {t("marketing.careers.perksTitle")}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {perks.map((perk, i) => {
              const Icon = PERK_ICONS[i % PERK_ICONS.length]
              return (
                <div key={i} className="rounded-xl border p-6 transition-colors hover:border-primary/50">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 font-semibold">{perk.title}</h3>
                  <p className="text-sm text-muted-foreground">{perk.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Open roles */}
      <section className="py-14 sm:py-16 lg:py-20">
        <div className="container">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("marketing.careers.openRolesTitle")}
          </h2>

          {/* Filter chips scroll horizontally on narrow screens instead of wrapping
              into a tall stack that pushes the listings off the fold. */}
          <div className="scroll-x -mx-1 mt-6 flex gap-2 px-1 pb-2">
            {teams.map((name) => (
              <button
                key={name}
                onClick={() => setTeam(name)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  team === name
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:border-primary/50 hover:bg-accent"
                }`}
              >
                {name === "all" ? t("common.all") : name}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            {visibleRoles.length === 0 ? (
              <Card>
                <CardContent className="p-0">
                  <EmptyState
                    icon={<Briefcase className="h-12 w-12" />}
                    title={t("marketing.careers.noRolesTitle")}
                    description={t("marketing.careers.noRolesDescription")}
                    action={
                      <Link href="/contact">
                        <Button variant="outline">{t("marketing.footer.contact")}</Button>
                      </Link>
                    }
                  />
                </CardContent>
              </Card>
            ) : (
              visibleRoles.map((role, i) => (
                <Card key={i} className="transition-colors hover:border-primary/50">
                  <CardContent className="flex flex-col gap-4 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{role.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{role.description}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" /> {role.team}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {role.location}
                        </span>
                        <Badge variant="secondary">{role.type}</Badge>
                      </div>
                    </div>
                    <Link href="/contact" className="shrink-0">
                      <Button variant="outline" className="w-full gap-1 md:w-auto">
                        {t("marketing.careers.apply")}{" "}
                        <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t py-14 sm:py-16">
        <div className="container text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("marketing.careers.ctaTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            {t("marketing.careers.ctaDescription")}
          </p>
          <Link href="/contact" className="mt-8 inline-block">
            <Button size="lg">{t("marketing.careers.ctaButton")}</Button>
          </Link>
        </div>
      </section>
    </MarketingLayout>
  )
}
