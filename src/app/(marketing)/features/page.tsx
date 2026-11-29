"use client"

import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { useTranslation } from "@/hooks/use-translation"
import { GraduationCap, Zap, Shield, BarChart3, Users, Star, FileText, Clock, Globe, Lock, Award, MessageSquare } from "lucide-react"

const iconMap: Record<string, React.ElementType> = {
  "Exam Builder": FileText,
  "Course Management": GraduationCap,
  "Auto-Grading": Zap,
  "Exam Integrity": Shield,
  "Analytics": BarChart3,
  "Role-Based Access": Users,
  "Timed Exams": Clock,
  "Multi-Language": Globe,
  "Secure & Compliant": Lock,
  "Certificates": Star,
  "Leaderboards": Award,
  "Feedback System": MessageSquare,
}

export default function FeaturesPage() {
  const { t, tData } = useTranslation()
  const features = tData<Array<{ title: string; description: string }>>("marketing.featuresDetail.items") || []

  return (
    <MarketingLayout>
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight">{t("marketing.featuresDetail.title")}</h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("marketing.featuresDetail.subtitle")}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {features.map((feature, i) => {
              const Icon = iconMap[feature.title] || FileText
              return (
                <div key={i} className="rounded-xl border p-6 hover:border-primary/50 transition-colors">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
