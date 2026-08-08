"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter } from "lucide-react"
import { questionService } from "@/services/mock-service"
import { Question } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

export default function QuestionBankPage() {
  const { t } = useTranslation()
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    questionService.getQuestions().then((res) => {
      setQuestions(res.data)
      setLoading(false)
    })
  }, [])

  const filtered = questions.filter((q) =>
    q.title.toLowerCase().includes(search.toLowerCase()) || q.tags?.some((t) => t.includes(search.toLowerCase()))
  )

  return (
    <div>
      <PageHeader title={t("dashboard.instructor.questionBank.title")} description={t("dashboard.instructor.questionBank.description")}>
        <Button variant="outline" size="sm" className="gap-1"><Filter className="h-4 w-4" /> {t("dashboard.instructor.questionBank.filter")}</Button>
        <Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> {t("dashboard.instructor.questionBank.newQuestion")}</Button>
      </PageHeader>

      <DataTable
        columns={[
          { id: "title", header: t("dashboard.instructor.questionBank.questionColumn"), cell: (q: Question) => (
            <div>
              <p className="text-sm font-medium">{q.title}</p>
              {q.description && <p className="text-xs text-muted-foreground">{q.description}</p>}
            </div>
          )},
          { id: "type", header: t("dashboard.instructor.questionBank.typeColumn"), cell: (q: Question) => <Badge variant="secondary">{q.type.replace(/_/g, " ")}</Badge> },
          { id: "points", header: t("dashboard.instructor.questionBank.pointsColumn"), accessorKey: "points" },
          { id: "difficulty", header: t("dashboard.instructor.questionBank.difficultyColumn"), cell: (q: Question) => <Badge variant={q.difficulty === "hard" ? "destructive" : q.difficulty === "medium" ? "warning" : "success"} className="capitalize">{q.difficulty}</Badge> },
          { id: "tags", header: t("dashboard.instructor.questionBank.tagsColumn"), cell: (q: Question) => (
            <div className="flex gap-1 flex-wrap">
              {q.tags?.slice(0, 3).map((tag) => <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>)}
            </div>
          )},
        ]}
        data={filtered}
        isLoading={loading}
        searchable
        searchValue={search}
        onSearchChange={setSearch}
      />
    </div>
  )
}
