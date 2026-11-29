import { useId } from "react"
import { APP_NAME } from "@/constants"
import { cn } from "@/lib/utils"

/** One pen stroke, drawn twice below: a tick that overshoots the bubble. */
const TICK = "M6.2 13.6c1.3 1 2.4 2.2 3.4 3.6 2.6-5 6.2-9.6 11.4-13.6"

/**
 * The ExamFlow mark: a filled answer-sheet bubble with a tick that runs past
 * its edge, the way a pen does when someone marks quickly. The tick is ink
 * coloured where it leaves the bubble and paper coloured where it crosses it.
 */
export function BrandMark({ className }: { className?: string }) {
  const clipId = useId()

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn("h-6 w-6 shrink-0", className)}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="10.5" cy="13.5" r="8.5" />
        </clipPath>
      </defs>
      <circle cx="10.5" cy="13.5" r="8.5" className="fill-primary" />
      <path d={TICK} className="stroke-primary" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={TICK}
        clipPath={`url(#${clipId})`}
        className="stroke-primary-foreground"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Mark plus wordmark. Pass `markOnly` where there is no room for the name. */
export function Brand({ className, markOnly = false }: { className?: string; markOnly?: boolean }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>
      <BrandMark />
      {!markOnly && (
        <span className="truncate font-display text-[1.3rem] font-semibold leading-none tracking-tight">
          {APP_NAME}
        </span>
      )}
    </span>
  )
}
