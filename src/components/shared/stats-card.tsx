import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  change?: number
  changeType?: "increase" | "decrease"
  icon?: React.ReactNode
  className?: string
}

export function StatsCard({ title, value, change, changeType, icon, className }: StatsCardProps) {
  return (
    <Card className={cn("", className)}>
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[0.8125rem] font-medium text-muted-foreground">{title}</p>
          {/* The icon sits in an empty answer bubble. */}
          {icon && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-foreground/15 text-muted-foreground">
              {icon}
            </div>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <p className="figures font-display text-[2rem] font-semibold leading-none tracking-tight">{value}</p>
          {change !== undefined && (
            <span
              className={cn(
                "figures inline-flex items-center text-xs font-medium",
                changeType === "increase" ? "text-success" : "text-destructive"
              )}
            >
              {changeType === "increase" ? (
                <TrendingUp className="me-0.5 h-3 w-3" />
              ) : (
                <TrendingDown className="me-0.5 h-3 w-3" />
              )}
              {Math.abs(change)}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
