"use client"

import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Mail, Phone, MapPin, Clock } from "lucide-react"
import { useTranslation } from "@/hooks/use-translation"

export default function ContactPage() {
  const { t } = useTranslation()

  return (
    <MarketingLayout>
      <section className="py-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight">{t("marketing.contact.title")}</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("marketing.contact.subtitle")}
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-xl font-semibold mb-6">{t("marketing.contact.formTitle")}</h2>
              <form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t("marketing.contact.name")}</Label>
                    <Input id="name" placeholder={t("marketing.contact.namePlaceholder")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("common.email")}</Label>
                    <Input id="email" type="email" placeholder={t("marketing.contact.emailPlaceholder")} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">{t("marketing.contact.subject")}</Label>
                  <Input id="subject" placeholder={t("marketing.contact.subjectPlaceholder")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">{t("marketing.contact.message")}</Label>
                  <Textarea id="message" rows={6} placeholder={t("marketing.contact.messagePlaceholder")} />
                </div>
                <Button type="submit" className="w-full">{t("marketing.contact.sendMessage")}</Button>
              </form>
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-6">{t("marketing.contact.infoTitle")}</h2>
              <div className="space-y-4">
                {[
                  { icon: Mail, label: t("marketing.contact.email"), value: t("marketing.contact.emailValue") },
                  { icon: Phone, label: t("marketing.contact.phone"), value: t("marketing.contact.phoneValue") },
                  { icon: MapPin, label: t("marketing.contact.address"), value: t("marketing.contact.addressValue") },
                  { icon: Clock, label: t("marketing.contact.hours"), value: t("marketing.contact.hoursValue") },
                ].map((item, i) => (
                  <Card key={i}>
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
