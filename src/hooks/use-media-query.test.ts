import { describe, it, expect } from "vitest"
import { renderHook } from "@testing-library/react"
import { useMediaQuery, useIsMobile, useIsTablet, useIsDesktop } from "./use-media-query"

describe("Unit: hooks/use-media-query.ts", () => {
  it("evaluates media queries with window.matchMedia", () => {
    const { result } = renderHook(() => useMediaQuery("(min-width: 1024px)"))
    expect(typeof result.current).toBe("boolean")
  })

  it("provides device breakpoint helper hooks", () => {
    const { result: mobile } = renderHook(() => useIsMobile())
    const { result: tablet } = renderHook(() => useIsTablet())
    const { result: desktop } = renderHook(() => useIsDesktop())

    expect(typeof mobile.current).toBe("boolean")
    expect(typeof tablet.current).toBe("boolean")
    expect(typeof desktop.current).toBe("boolean")
  })
})
