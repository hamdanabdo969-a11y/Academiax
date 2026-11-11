import { describe, expect, it } from "vitest"
import { clockOffsetMs, formatClock, remainingSeconds } from "./exam-time"

describe("Unit: lib/exam-time.ts", () => {
  const deadline = new Date("2026-11-11T10:15:00Z")
  const at = (iso: string) => new Date(iso).getTime()

  it("computes remaining time from the deadline, not from a stored counter", () => {
    expect(remainingSeconds(deadline, 0, at("2026-11-11T09:30:00Z"))).toBe(45 * 60)
    // The same call after a "reload" twenty minutes later needs no saved state.
    expect(remainingSeconds(deadline, 0, at("2026-11-11T09:50:00Z"))).toBe(25 * 60)
  })

  it("never goes below zero", () => {
    expect(remainingSeconds(deadline, 0, at("2026-11-11T10:15:00Z"))).toBe(0)
    expect(remainingSeconds(deadline, 0, at("2026-11-11T11:00:00Z"))).toBe(0)
  })

  it("rounds a partial second up so the clock does not show 0:00 early", () => {
    expect(remainingSeconds(deadline, 0, at("2026-11-11T10:14:59.400Z"))).toBe(1)
  })

  it("corrects a device clock that is wrong", () => {
    const clientNow = at("2026-11-11T09:25:00Z") // device is five minutes slow
    const offset = clockOffsetMs(new Date("2026-11-11T09:30:00Z"), clientNow)

    expect(offset).toBe(5 * 60_000)
    expect(remainingSeconds(deadline, offset, clientNow)).toBe(45 * 60)
    expect(clockOffsetMs(undefined, clientNow)).toBe(0)
  })

  it("formats minutes and hours", () => {
    expect(formatClock(0)).toBe("0:00")
    expect(formatClock(75)).toBe("1:15")
    expect(formatClock(3725)).toBe("1:02:05")
    expect(formatClock(-5)).toBe("0:00")
  })
})
