"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Plus, Send } from "lucide-react"
import { userService } from "@/services"
import { User } from "@/types"
import { useTranslation } from "@/hooks/use-translation"

export default function InstructorStudentsPage() {
  const { t, format } = useTranslation()
  const [students, setStudents] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    userService.getStudents().then((data) => {
      setStudents(data)
      setLoading(false)
    })
  }, [])

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <PageHeader title={t("dashboard.instructor.studentsList.title")} description={t("dashboard.instructor.studentsList.description")}>
        <Button className="gap-1"><Plus className="h-4 w-4" /> {t("dashboard.instructor.studentsList.addStudent")}</Button>
      </PageHeader>

      <DataTable
        columns={[
          { id: "name", header: t("dashboard.instructor.studentsList.nameColumn"), cell: (s: User) => (
            <div className="flex items-center gap-2">
              <Avatar src={s.avatar} alt={s.name} fallback={s.name.charAt(0)} size="sm" />
              <div>
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.email}</p>
              </div>
            </div>
          )},
          { id: "email", header: t("dashboard.instructor.studentsList.emailColumn"), accessorKey: "email" },
          { id: "status", header: t("dashboard.instructor.studentsList.statusColumn"), cell: () => <Badge variant="success">{t("dashboard.instructor.studentsList.active")}</Badge> },
          { id: "lastLogin", header: t("dashboard.instructor.studentsList.lastActiveColumn"), cell: (s: User) => <span className="text-sm">{(s.lastLogin && format.date(s.lastLogin)) || t("dashboard.instructor.studentsList.never")}</span> },
          { id: "actions", header: "", cell: () => (
            <Button variant="ghost" size="icon" className="h-8 w-8"><Send className="h-4 w-4" /></Button>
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
