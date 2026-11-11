"use client"

import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock } from "lucide-react"
import { useTranslation } from "@/hooks/use-translation"

const categoryMap: Record<string, string> = {
  "Best Practices": "marketing.blog.categories.bestPractices",
  "Industry Insights": "marketing.blog.categories.industryInsights",
  "Security": "marketing.blog.categories.security",
  "Teaching": "marketing.blog.categories.teaching",
  "Analytics": "marketing.blog.categories.analytics",
  "Tutorial": "marketing.blog.categories.tutorial",
}

export default function BlogPage() {
  const { t, tData } = useTranslation()
  const posts = tData<Array<{ title: string; category: string; date: string; readTime: string; excerpt: string }>>("marketing.blog.posts") || []

  return (
    <MarketingLayout>
      <section className="py-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight">{t("marketing.blog.title")}</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("marketing.blog.subtitle")}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {posts.map((post, i) => (
              <Card key={i} className="group cursor-pointer hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <Badge variant="secondary" className="mb-3">{t(categoryMap[post.category] || post.category)}</Badge>
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">{post.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {post.date}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {post.readTime}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
