"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "@/hooks/use-translation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Award, Download, ExternalLink, Calendar } from "lucide-react"
import { certificateService } from "@/services/mock-service"
import { Certificate } from "@/types"
import { useAuthStore } from "@/store/auth-store"
import { EmptyState } from "@/components/ui/empty-state"

export default function StudentCertificatesPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    certificateService.getCertificates({ studentId: user?.id }).then((res) => {
      setCertificates(res.data)
      setLoading(false)
    })
  }, [user])

  if (!loading && certificates.length === 0) {
    return (
      <PageHeader title={t("dashboard.student.certificates.title")} description={t("dashboard.student.certificates.description")}>
        <EmptyState icon={<Award className="h-12 w-12" />} title={t("dashboard.student.certificates.noCertificatesTitle")} description={t("dashboard.student.certificates.noCertificatesDescription")} />
      </PageHeader>
    )
  }

  return (
    <div>
      <PageHeader title={t("dashboard.student.certificates.title")} description={t("dashboard.student.certificates.description")} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {certificates.map((cert) => (
          <Card key={cert.id} className="group hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Award className="h-8 w-8 text-warning" />
                <Badge variant="success">{cert.grade}</Badge>
              </div>
              <CardTitle className="text-base mt-2">{cert.courseName}</CardTitle>
              <p className="text-xs text-muted-foreground">{cert.examTitle}</p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                <Calendar className="h-3 w-3" />
                {t("dashboard.student.certificates.issued")}: {cert.issuedAt.toLocaleDateString()}
              </div>
              <p className="text-xs text-muted-foreground mb-4">{t("common.certificateNumber")}: {cert.certificateNumber}</p>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1 gap-1"><Download className="h-3 w-3" /> {t("dashboard.student.certificates.download")}</Button>
                <Button size="sm" variant="outline" className="gap-1"><ExternalLink className="h-3 w-3" /> {t("dashboard.student.certificates.view")}</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
