import React from "react"
import { describe, it, expect } from "vitest"
import { render } from "@testing-library/react"
import { Progress } from "./progress"

describe("Unit: components/ui/progress.tsx", () => {
  it("renders percentage width and clamps values between 0 and 100", () => {
    const { container: c1 } = render(<Progress value={75} max={100} />)
    const bar1 = c1.querySelector(".transition-all") as HTMLElement
    expect(bar1.style.width).toBe("75%")

    const { container: c2 } = render(<Progress value={150} max={100} />)
    const bar2 = c2.querySelector(".transition-all") as HTMLElement
    expect(bar2.style.width).toBe("100%")

    const { container: c3 } = render(<Progress value={-20} max={100} />)
    const bar3 = c3.querySelector(".transition-all") as HTMLElement
    expect(bar3.style.width).toBe("0%")
  })

  it("applies variant styles (success, danger)", () => {
    const { container } = render(<Progress value={50} variant="success" />)
    const bar = container.querySelector(".transition-all") as HTMLElement
    expect(bar.className).toContain("bg-success")
  })
})
