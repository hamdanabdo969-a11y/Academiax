"use client"

import Link from "next/link"
import { APP_NAME } from "@/constants"
import { AnswerSheet } from "@/components/shared/answer-sheet"
import { Brand } from "@/components/shared/brand-mark"
import { useTranslation } from "@/hooks/use-translation"

export function AuthLayout({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle?: string }) {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="rise-in mx-auto w-full max-w-sm">
          <Link
            href="/"
            className="mb-10 inline-flex rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <Brand />
          </Link>
          <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>

      {/* The ink panel: ruled like the inside cover of an exam booklet. */}
      <div className="relative hidden items-center justify-center overflow-hidden bg-ink p-12 text-ink-foreground lg:flex lg:flex-1">
        <div
          aria-hidden="true"
          className="paper-ruled absolute inset-0 [--rule-color:hsl(var(--ink-panel-foreground)/0.06)]"
        />
        <div className="relative w-full max-w-md">
          <AnswerSheet className="max-w-[22rem]" />
          <div className="mt-20">
            <h2 className="text-3xl font-medium tracking-tight xl:text-4xl">
              {t("auth.welcomeTitle")} {APP_NAME}
            </h2>
            <p className="mt-4 leading-relaxed text-ink-foreground/75">{t("auth.welcomeDescription")}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
