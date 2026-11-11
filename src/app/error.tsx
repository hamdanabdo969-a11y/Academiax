"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import { AlertTriangle, RotateCcw } from "lucide-react"

/**
 * Route-level error boundary. Without one, a thrown render error leaves the
 * visitor on a blank screen; this keeps them on a real page with a way out.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { t } = useTranslation()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10">
          <AlertTriangle className="h-8 w-8 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("errors.generic.heading")}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          {t("errors.generic.description")}
        </p>

        {error.digest && (
          <p className="mt-4 break-all font-mono text-xs text-muted-foreground dir-ltr">
            {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={reset} className="w-full gap-2 sm:w-auto">
            <RotateCcw className="h-4 w-4" /> {t("errors.generic.retry")}
          </Button>
          <Link href="/" className="sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">{t("common.backToHome")}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
