"use client"

import Link from "next/link"
import { APP_NAME } from "@/constants"
import { GraduationCap } from "lucide-react"
import { useTranslation } from "@/hooks/use-translation"

export function AuthLayout({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle?: string }) {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-8">
            <GraduationCap className="h-6 w-6 text-primary" />
            {APP_NAME}
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/10 via-primary/5 to-background items-center justify-center p-12">
        <div className="max-w-md text-center">
          <GraduationCap className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">{t("auth.welcomeTitle")} {APP_NAME}</h2>
          <p className="text-muted-foreground">
            {t("auth.welcomeDescription")}
          </p>
        </div>
      </div>
    </div>
  )
}
