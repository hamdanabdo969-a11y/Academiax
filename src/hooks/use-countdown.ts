"use client"

import { useEffect, useState } from "react"
import { remainingSeconds } from "@/lib/exam-time"

/**
 * Seconds left until `deadline`, recomputed from the clock on every tick and
 * whenever the tab becomes visible again (background tabs throttle timers).
 * Returns null while there is no deadline.
 */
export function useCountdown(deadline: Date | undefined, offsetMs = 0): number | null {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!deadline) return

    const tick = () => setNow(Date.now())
    // `now` was captured when the component mounted, which can be well before
    // the deadline existed (the time spent on the start screen). Refresh it
    // straight away rather than showing a stale reading until the first tick.
    const immediate = setTimeout(tick, 0)
    const interval = setInterval(tick, 1000)
    document.addEventListener("visibilitychange", tick)

    return () => {
      clearTimeout(immediate)
      clearInterval(interval)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [deadline])

  return deadline ? remainingSeconds(deadline, offsetMs, now) : null
}
