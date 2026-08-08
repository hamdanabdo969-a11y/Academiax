"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { courseService } from "@/services/mock-service"
import { Course } from "@/types"
import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"

export default function InstructorCoursesPage() {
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
      <PageHeader title={t("dashboard.instructor.coursesList.title")} description={t("dashboard.instructor.coursesList.description")}>
        <Button className="gap-1"><Plus className="h-4 w-4" /> {t("dashboard.instructor.coursesList.newCourse")}</Button>
      </PageHeader>

      <DataTable
        columns={[
          { id: "code", header: t("dashboard.instructor.coursesList.codeColumn"), accessorKey: "code" },
          { id: "title", header: t("dashboard.instructor.coursesList.titleColumn"), accessorKey: "title", sortable: true },
          { id: "students", header: t("dashboard.instructor.coursesList.studentsColumn"), accessorKey: "students", sortable: true },
          { id: "exams", header: t("dashboard.instructor.coursesList.examsColumn"), accessorKey: "exams" },
          { id: "difficulty", header: t("dashboard.instructor.coursesList.difficultyColumn"), cell: (c: Course) => <Badge variant="secondary" className="capitalize">{c.difficulty}</Badge> },
          { id: "status", header: t("dashboard.instructor.coursesList.statusColumn"), cell: (c: Course) => <Badge variant={c.status === "published" ? "success" : c.status === "draft" ? "warning" : "secondary"} className="capitalize">{c.status}</Badge> },
        ]}
        data={filtered}
        isLoading={loading}
        searchable
        searchValue={search}
        onSearchChange={setSearch}
        onRowClick={(c) => {}}
      />
    </div>
  )
}
