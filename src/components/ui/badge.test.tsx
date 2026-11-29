import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Badge } from "./badge"

describe("Unit: components/ui/badge.tsx", () => {
  it("renders badge text with proper variant styling", () => {
    render(<Badge variant="success">Active</Badge>)
    const badge = screen.getByText("Active")
    expect(badge.className).toContain("bg-success/15")
    expect(badge.className).toContain("text-success")
  })

  it("renders warning and destructive variants", () => {
    render(
      <div>
        <Badge variant="warning">Pending</Badge>
        <Badge variant="destructive">Failed</Badge>
      </div>
    )
    expect(screen.getByText("Pending").className).toContain("text-warning")
    expect(screen.getByText("Failed").className).toContain("bg-destructive")
  })
})
