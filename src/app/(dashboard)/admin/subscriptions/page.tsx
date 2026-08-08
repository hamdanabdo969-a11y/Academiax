"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CreditCard, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { SUBSCRIPTION_PLANS } from "@/constants"
import { useTranslation } from "@/hooks/use-translation"

export default function AdminSubscriptionsPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t("dashboard.admin.subscriptions.title")} description={t("dashboard.admin.subscriptions.description")} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {SUBSCRIPTION_PLANS.map((plan) => (
          <Card key={plan.id} className={plan.isPopular ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{plan.name}</CardTitle>
                {plan.isPopular && <Badge variant="default">{t("dashboard.admin.subscriptions.currentPlans")}</Badge>}
              </div>
              <p className="text-2xl font-bold">${plan.price}<span className="text-sm font-normal text-muted-foreground">/{plan.interval}</span></p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>{t("dashboard.admin.subscriptions.active")}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { org: t("dashboard.admin.subscriptions.organizationColumn"), plan: "Professional", status: t("dashboard.admin.subscriptions.active"), nextBilling: "Jul 1, 2024", amount: "$299/mo" },
              { org: "EduTech Solutions", plan: "Starter", status: t("dashboard.admin.subscriptions.active"), nextBilling: "Jul 1, 2024", amount: "$99/mo" },
              { org: "Tech Academy", plan: "Starter", status: t("dashboard.admin.subscriptions.active"), nextBilling: "Jul 15, 2024", amount: "$99/mo" },
            ].map((sub, i) => (
              <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium">{sub.org}</p>
                  <p className="text-xs text-muted-foreground">{sub.plan} - {sub.amount}</p>
                </div>
                <div className="text-right">
                  <Badge variant="success">{t("dashboard.admin.subscriptions.active")}</Badge>
                  <p className="text-xs text-muted-foreground mt-1">{t("dashboard.admin.subscriptions.planColumn")}: {sub.nextBilling}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
