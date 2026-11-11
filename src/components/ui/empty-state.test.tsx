import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { EmptyState } from "./empty-state"
import { Button } from "./button"

describe("Unit: components/ui/empty-state.tsx", () => {
  it("renders title, description and action button", () => {
    render(
      <EmptyState
        title="No exams found"
        description="Create your first exam to get started"
        action={<Button>Create Exam</Button>}
      />
    )

    expect(screen.getByText("No exams found")).toBeDefined()
    expect(screen.getByText("Create your first exam to get started")).toBeDefined()
    expect(screen.getByRole("button", { name: "Create Exam" })).toBeDefined()
  })
})
