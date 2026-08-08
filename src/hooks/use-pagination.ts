"use client"

import { useState, useMemo } from "react"

interface UsePaginationOptions {
  initialPage?: number
  initialPageSize?: number
  total: number
}

export function usePagination({ initialPage = 1, initialPageSize = 10, total }: UsePaginationOptions) {
  const [page, setPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize])

  const goToPage = (p: number) => {
    setPage(Math.max(1, Math.min(p, totalPages)))
  }

  const nextPage = () => goToPage(page + 1)
  const prevPage = () => goToPage(page - 1)

  const reset = () => {
    setPage(1)
  }

  return {
    page,
    pageSize,
    totalPages,
    setPage: goToPage,
    setPageSize: (size: number) => {
      setPageSize(size)
      setPage(1)
    },
    nextPage,
    prevPage,
    reset,
  }
}
