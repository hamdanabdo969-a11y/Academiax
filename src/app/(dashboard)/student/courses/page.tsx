"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BookOpen, Users, FileText, Search, ArrowRight } from "lucide-react"
import { courseService } from "@/services/mock-service"
import { Course } from "@/types"
import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"

export default function StudentCoursesPage() {
  const { t } = useTranslation()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    courseService.getCourses().then((res) => {
      setCourses(res.data)
      setLoading(false)
    })
  }, [])

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <PageHeader title={t("dashboard.student.courses.title")} description={t("dashboard.student.courses.description")}>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("dashboard.student.courses.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full ps-8"
            aria-label={t("dashboard.student.courses.searchPlaceholder")}
          />
        </div>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {filtered.map((course) => (
          <Card key={course.id} className="group hover:border-primary/50 transition-colors">
            {course.thumbnail && (
              <div className="relative h-40 overflow-hidden rounded-t-xl">
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                <Badge className="absolute top-2 end-2" variant="secondary">{course.difficulty}</Badge>
              </div>
            )}
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{course.code}</p>
                  <CardTitle className="text-base">{course.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{course.description}</p>
              {/* Wraps so three metrics never push the card past the screen. */}
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><BookOpen className="h-3 w-3 shrink-0" /> {course.modules} {t("common.modules")}</span>
                <span className="flex items-center gap-1"><FileText className="h-3 w-3 shrink-0" /> {course.exams} {t("common.exams")}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3 shrink-0" /> {course.students} {t("common.students")}</span>
              </div>
              <Link href={`/student/exams?courseId=${course.id}`}>
                <Button variant="outline" size="sm" className="w-full gap-1">{t("dashboard.student.courses.viewExams")} <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
