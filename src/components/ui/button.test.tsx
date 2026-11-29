import React from "react"
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Button } from "./button"

describe("Unit: components/ui/button.tsx", () => {
  it("renders button label and fires onClick", () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click Me</Button>)

    const btn = screen.getByRole("button", { name: "Click Me" })
    expect(btn).toBeDefined()

    fireEvent.click(btn)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it("applies variant and size styles", () => {
    render(
      <Button variant="destructive" size="lg">
        Delete
      </Button>
    )
    const btn = screen.getByRole("button", { name: "Delete" })
    expect(btn.className).toContain("bg-destructive")
    expect(btn.className).toContain("h-10")
  })

  it("respects disabled state", () => {
    const handleClick = vi.fn()
    render(
      <Button disabled onClick={handleClick}>
        Disabled Action
      </Button>
    )
    const btn = screen.getByRole("button", { name: "Disabled Action" }) as HTMLButtonElement
    expect(btn.disabled).toBe(true)

    fireEvent.click(btn)
    expect(handleClick).not.toHaveBeenCalled()
  })
})
