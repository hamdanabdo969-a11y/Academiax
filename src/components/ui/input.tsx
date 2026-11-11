import * as React from "react"
import { cn } from "@/lib/utils"
import { sanitizeInput } from "@/lib/security"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /**
   * If true (default), automatically neutralizes script tags, event handlers,
   * and dangerous protocols from input changes and pasted values.
   */
  sanitize?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, sanitize = true, onChange, onPaste, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (sanitize && type !== "password") {
        const sanitized = sanitizeInput(e.target.value)
        if (sanitized !== e.target.value) {
          e.target.value = sanitized
        }
      }
      onChange?.(e)
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      if (sanitize && type !== "password") {
        const pasteData = e.clipboardData?.getData("text")
        if (pasteData) {
          const sanitized = sanitizeInput(pasteData)
          if (sanitized !== pasteData) {
            e.preventDefault()
            const target = e.target as HTMLInputElement
            const start = target.selectionStart || 0
            const end = target.selectionEnd || 0
            const currentValue = target.value
            const newValue = currentValue.substring(0, start) + sanitized + currentValue.substring(end)
            target.value = newValue
            target.dispatchEvent(new Event("input", { bubbles: true }))
            return
          }
        }
      }
      onPaste?.(e)
    }

    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-[inset_0_1px_1px_hsl(var(--shadow-ink)/0.05)] transition-[border-color,box-shadow] file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground hover:border-foreground/45 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        onChange={handleChange}
        onPaste={handlePaste}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
