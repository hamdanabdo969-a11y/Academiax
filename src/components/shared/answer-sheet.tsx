import { BarChart3, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * The product's signature illustration: a marked answer sheet with a running
 * timer and a results chip. It is built from the same tokens as the interface,
 * so it follows every theme, and it carries no words -- only figures and the
 * letters A-D -- so it needs no translation. It is decorative and hidden from
 * assistive technology; `dir="ltr"` keeps the sheet from mirroring in Arabic.
 */

// Which bubble (0-3) is filled on each row, and whether the examiner ticked it.
const ROWS = [
  { filled: 1, correct: true },
  { filled: 3, correct: true },
  { filled: 0, correct: true },
  { filled: 2, correct: false },
  { filled: 1, correct: true },
  { filled: 3, correct: true },
]

const BARS = [38, 62, 84, 100, 70, 46]

const TICK_PATH = "M2.5 8.8c1.2 1 2.2 2.1 3.3 3.4 1.8-3.6 4.4-6.6 7.8-9"
const CROSS_PATH = "M3.4 3.6c2.6 2.4 5.6 5.4 8.8 8.9M12.4 3.2C9.4 6 6.6 9 3.6 12.6"
// A circle drawn the way a hand draws one: it overshoots and overlaps itself.
const CIRCLE_PATH =
  "M47 9C29 1 6 12 6 31c0 18 22 28 41 20 17-7 20-30 5-39C43 7 31 6 23 10"

export function AnswerSheet({ className }: { className?: string }) {
  return (
    <div dir="ltr" aria-hidden="true" className={cn("relative mx-auto w-full max-w-[25rem] select-none", className)}>
      {/* The sheet */}
      <div
        className="rise-in relative -rotate-2 rounded-lg border bg-card px-6 pb-10 pt-7 text-card-foreground shadow-[var(--shadow-lift)] sm:px-7"
        style={{ "--delay": "120ms" } as React.CSSProperties}
      >
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-2.5 pt-1">
            <div className="h-2 w-3/5 rounded-full bg-foreground/80" />
            <div className="h-1.5 w-2/5 rounded-full bg-foreground/15" />
          </div>

          {/* The circled score, in the examiner's red pencil. */}
          <div className="relative -me-1 -mt-2 flex h-16 w-16 shrink-0 items-center justify-center">
            <svg viewBox="0 0 60 60" fill="none" className="absolute inset-0 h-full w-full text-destructive">
              <path
                d={CIRCLE_PATH}
                pathLength={1}
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="draw-stroke"
                style={{ "--delay": "1500ms", animationDuration: "900ms" } as React.CSSProperties}
              />
            </svg>
            <span className="figures font-display text-2xl font-semibold text-destructive">92</span>
          </div>
        </div>

        <div className="mt-5 border-t border-dashed pt-4">
          <div className="mb-2 grid grid-cols-[1.75rem_repeat(4,1.5rem)_1fr] items-center gap-x-3 font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            <span />
            {["A", "B", "C", "D"].map((letter) => (
              <span key={letter} className="text-center">
                {letter}
              </span>
            ))}
            <span />
          </div>

          <div className="space-y-2.5">
            {ROWS.map((row, rowIndex) => (
              <div key={rowIndex} className="grid grid-cols-[1.75rem_repeat(4,1.5rem)_1fr] items-center gap-x-3">
                <span className="figures font-mono text-xs text-muted-foreground">
                  {String(rowIndex + 1).padStart(2, "0")}
                </span>
                {[0, 1, 2, 3].map((bubble) => (
                  <span
                    key={bubble}
                    className={cn(
                      "mx-auto h-[1.125rem] w-[1.125rem] rounded-full border-[1.5px]",
                      bubble === row.filled ? "border-primary bg-primary" : "border-foreground/25"
                    )}
                  />
                ))}
                <svg viewBox="0 0 16 16" fill="none" className="ms-auto h-4 w-4 text-destructive">
                  <path
                    d={row.correct ? TICK_PATH : CROSS_PATH}
                    pathLength={1}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="draw-stroke"
                    style={{ "--delay": `${700 + rowIndex * 120}ms`, animationDuration: "360ms" } as React.CSSProperties}
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timer chip */}
      <div
        className="rise-in absolute -left-2 -top-9 rotate-3 rounded-lg border bg-card px-3.5 py-2.5 text-card-foreground shadow-[var(--shadow-lift)] sm:-left-8"
        style={{ "--delay": "420ms" } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="figures font-mono text-sm font-medium">24:18</span>
        </div>
        <div className="mt-2 h-1 w-20 overflow-hidden rounded-full bg-primary/15">
          <div className="h-full w-[62%] rounded-full bg-primary" />
        </div>
      </div>

      {/* Results chip */}
      <div
        className="rise-in absolute -bottom-12 -right-2 rotate-2 rounded-lg border bg-card px-4 py-3 text-card-foreground shadow-[var(--shadow-lift)] sm:-right-8"
        style={{ "--delay": "560ms" } as React.CSSProperties}
      >
        <div className="flex items-end gap-3">
          <div className="flex h-10 items-end gap-1">
            {BARS.map((height, i) => (
              <span
                key={i}
                className={cn("w-1.5 rounded-sm", i === 3 ? "bg-primary" : "bg-primary/25")}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div>
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <p className="figures mt-1 font-display text-xl font-semibold leading-none">78%</p>
          </div>
        </div>
      </div>
    </div>
  )
}
