import { describe, it, expect } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { usePagination } from "./use-pagination"

describe("Unit: hooks/use-pagination.ts", () => {
  it("initializes with computed totalPages and defaults", () => {
    const { result } = renderHook(() =>
      usePagination({ total: 45, initialPage: 1, initialPageSize: 10 })
    )

    expect(result.current.page).toBe(1)
    expect(result.current.pageSize).toBe(10)
    expect(result.current.totalPages).toBe(5)
  })

  it("navigates forward with nextPage within boundaries", () => {
    const { result } = renderHook(() =>
      usePagination({ total: 25, initialPage: 1, initialPageSize: 10 })
    )

    act(() => {
      result.current.nextPage()
    })
    expect(result.current.page).toBe(2)

    act(() => {
      result.current.nextPage()
    })
    expect(result.current.page).toBe(3)

    act(() => {
      result.current.nextPage()
    })
    expect(result.current.page).toBe(3)
  })

  it("navigates backward with prevPage not going below 1", () => {
    const { result } = renderHook(() =>
      usePagination({ total: 25, initialPage: 2, initialPageSize: 10 })
    )

    act(() => {
      result.current.prevPage()
    })
    expect(result.current.page).toBe(1)

    act(() => {
      result.current.prevPage()
    })
    expect(result.current.page).toBe(1)
  })

  it("updates pageSize and resets page to 1", () => {
    const { result } = renderHook(() =>
      usePagination({ total: 100, initialPage: 4, initialPageSize: 10 })
    )

    act(() => {
      result.current.setPageSize(25)
    })
    expect(result.current.pageSize).toBe(25)
    expect(result.current.page).toBe(1)
    expect(result.current.totalPages).toBe(4)
  })

  it("resets page back to 1", () => {
    const { result } = renderHook(() =>
      usePagination({ total: 100, initialPage: 5, initialPageSize: 10 })
    )

    act(() => {
      result.current.reset()
    })
    expect(result.current.page).toBe(1)
  })
})
