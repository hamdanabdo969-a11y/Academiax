import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Card, CardHeader, CardTitle, CardContent } from "./card"

describe("Unit: components/ui/card.tsx", () => {
  it("renders card hierarchy with title and content", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Exam Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Details about the exam</p>
        </CardContent>
      </Card>
    )

    expect(screen.getByText("Exam Overview")).toBeDefined()
    expect(screen.getByText("Details about the exam")).toBeDefined()
  })
})
