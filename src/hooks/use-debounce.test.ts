import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { useDebounce } from "./use-debounce"

describe("Unit: hooks/use-debounce.ts", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("initial", 300))
    expect(result.current).toBe("initial")
  })

  it("updates value only after specified delay", () => {
    let value = "first"
    const { result, rerender } = renderHook(() => useDebounce(value, 300))

    value = "second"
    rerender()

    expect(result.current).toBe("first")

    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(result.current).toBe("first")

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe("second")
  })
})
