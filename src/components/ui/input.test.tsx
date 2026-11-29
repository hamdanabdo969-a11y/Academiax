import React, { useState } from "react"
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Input } from "./input"

describe("Unit: components/ui/input.tsx", () => {
  it("renders with placeholder and handles text typing", () => {
    let value = ""
    render(
      <Input
        placeholder="Enter your email"
        onChange={(e) => {
          value = e.target.value
        }}
      />
    )

    const input = screen.getByPlaceholderText("Enter your email")
    fireEvent.change(input, { target: { value: "test@example.com" } })
    expect(value).toBe("test@example.com")
  })

  it("neutralizes script tags on change", () => {
    let captured = ""
    render(
      <Input
        placeholder="Username"
        onChange={(e) => {
          captured = e.target.value
        }}
      />
    )

    const input = screen.getByPlaceholderText("Username")
    fireEvent.change(input, {
      target: { value: 'User <script>alert(1)</script>' },
    })

    expect(captured).toBe("User")
  })

  it("neutralizes pasted script injection payload", () => {
    render(<Input placeholder="Paste target" />)
    const input = screen.getByPlaceholderText("Paste target") as HTMLInputElement

    fireEvent.paste(input, {
      clipboardData: {
        getData: () => '<script>steal()</script>Pasted Content',
      },
    })

    expect(input.value).toBe("Pasted Content")
  })

  it("preserves password special characters when type='password'", () => {
    let captured = ""
    render(
      <Input
        type="password"
        placeholder="Password"
        onChange={(e) => {
          captured = e.target.value
        }}
      />
    )

    const input = screen.getByPlaceholderText("Password")
    const pass = "Secr<et>#123!"
    fireEvent.change(input, { target: { value: pass } })
    expect(captured).toBe(pass)
  })

  it("allows opting out of sanitization with sanitize={false}", () => {
    let raw = ""
    render(
      <Input
        sanitize={false}
        placeholder="Raw code"
        onChange={(e) => {
          raw = e.target.value
        }}
      />
    )

    const input = screen.getByPlaceholderText("Raw code")
    const code = "const x = '<script>';"
    fireEvent.change(input, { target: { value: code } })
    expect(raw).toBe(code)
  })
})
