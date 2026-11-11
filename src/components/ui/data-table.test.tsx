import React from "react"
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { DataTable } from "./data-table"

describe("Unit: components/ui/data-table.tsx", () => {
  interface TestItem {
    id: string
    name: string
    score: number
  }

  const testColumns = [
    { id: "name", header: "Name", accessorKey: "name" as const, sortable: true },
    { id: "score", header: "Score", accessorKey: "score" as const, sortable: true },
  ]

  const testData: TestItem[] = [
    { id: "1", name: "Alice", score: 95 },
    { id: "2", name: "Bob", score: 82 },
  ]

  it("renders table headers and rows of data", () => {
    render(<DataTable columns={testColumns} data={testData} />)

    expect(screen.getByText("Name")).toBeDefined()
    expect(screen.getByText("Score")).toBeDefined()
    expect(screen.getByText("Alice")).toBeDefined()
    expect(screen.getByText("Bob")).toBeDefined()
    expect(screen.getByText("95")).toBeDefined()
    expect(screen.getByText("82")).toBeDefined()
  })

  it("renders empty state when data array is empty", () => {
    render(
      <DataTable
        columns={testColumns}
        data={[]}
        emptyTitle="No records found"
        emptyDescription="There are currently no items to display."
      />
    )

    expect(screen.getByText("No records found")).toBeDefined()
    expect(screen.getByText("There are currently no items to display.")).toBeDefined()
  })

  it("renders search input when searchable is true and responds to input", () => {
    const handleSearch = vi.fn()
    render(
      <DataTable
        columns={testColumns}
        data={testData}
        searchable
        searchPlaceholder="Search candidates..."
        searchValue=""
        onSearchChange={handleSearch}
      />
    )

    const input = screen.getByPlaceholderText("Search candidates...")
    fireEvent.change(input, { target: { value: "Alice" } })
    expect(handleSearch).toHaveBeenCalledWith("Alice")
  })

  it("triggers onSort when clicking a sortable column header", () => {
    const handleSort = vi.fn()
    render(
      <DataTable
        columns={testColumns}
        data={testData}
        onSort={handleSort}
      />
    )

    const nameHeader = screen.getByText("Name")
    fireEvent.click(nameHeader)
    expect(handleSort).toHaveBeenCalledWith("name")
  })
})
