import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Textarea } from "./textarea"

describe("Unit: components/ui/textarea.tsx", () => {
  it("renders textarea and handles input change", () => {
    let captured = ""
    render(
      <Textarea
        placeholder="Enter description"
        onChange={(e) => {
          captured = e.target.value
        }}
      />
    )

    const textarea = screen.getByPlaceholderText("Enter description")
    fireEvent.change(textarea, { target: { value: "Exam description text" } })
    expect(captured).toBe("Exam description text")
  })

  it("neutralizes script injection on change", () => {
    let captured = ""
    render(
      <Textarea
        placeholder="Essay"
        onChange={(e) => {
          captured = e.target.value
        }}
      />
    )

    const textarea = screen.getByPlaceholderText("Essay")
    fireEvent.change(textarea, {
      target: { value: 'Answer <script>alert(1)</script> details' },
    })
    expect(captured).toBe("Answer  details")
  })

  it("neutralizes pasted script injection in textarea", () => {
    render(<Textarea placeholder="Paste essay" />)
    const textarea = screen.getByPlaceholderText("Paste essay") as HTMLTextAreaElement

    fireEvent.paste(textarea, {
      clipboardData: {
        getData: () => '<script>evil()</script>Valid essay paragraph.',
      },
    })

    expect(textarea.value).toBe("Valid essay paragraph.")
  })
})
