import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Breadcrumb } from "./breadcrumb"

describe("Unit: components/shared/breadcrumb.tsx", () => {
  it("renders navigation items and active terminal item", () => {
    render(
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/student/dashboard" },
          { label: "My Exams", href: "/student/exams" },
          { label: "CS101 Midterm" },
        ]}
      />
    )

    const link1 = screen.getByRole("link", { name: "Dashboard" })
    expect(link1.getAttribute("href")).toBe("/student/dashboard")

    const link2 = screen.getByRole("link", { name: "My Exams" })
    expect(link2.getAttribute("href")).toBe("/student/exams")

    const active = screen.getByText("CS101 Midterm")
    expect(active.tagName.toLowerCase()).not.toBe("a")
  })
})
