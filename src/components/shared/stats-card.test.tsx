import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { StatsCard } from "./stats-card"

describe("Unit: components/shared/stats-card.tsx", () => {
  it("renders title, metric value, and positive change indicator", () => {
    render(
      <StatsCard
        title="Total Students"
        value={185}
        change={12}
        changeType="increase"
      />
    )

    expect(screen.getByText("Total Students")).toBeDefined()
    expect(screen.getByText("185")).toBeDefined()
    expect(screen.getByText("12%")).toBeDefined()
    expect(screen.getByText("12%").className).toContain("text-success")
  })

  it("renders negative change indicator with destructive color", () => {
    render(
      <StatsCard
        title="Unresolved Tickets"
        value={3}
        change={-5}
        changeType="decrease"
      />
    )

    expect(screen.getByText("5%")).toBeDefined()
    expect(screen.getByText("5%").className).toContain("text-destructive")
  })
})
