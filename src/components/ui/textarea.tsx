import * as React from "react"
import { cn } from "@/lib/utils"
import { sanitizeInput } from "@/lib/security"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /**
   * If true (default), automatically neutralizes script tags, event handlers,
   * and dangerous protocols from input changes and pasted values.
   */
  sanitize?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, sanitize = true, onChange, onPaste, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (sanitize) {
        const sanitized = sanitizeInput(e.target.value)
        if (sanitized !== e.target.value) {
          e.target.value = sanitized
        }
      }
      onChange?.(e)
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      if (sanitize) {
        const pasteData = e.clipboardData?.getData("text")
        if (pasteData) {
          const sanitized = sanitizeInput(pasteData)
          if (sanitized !== pasteData) {
            e.preventDefault()
            const target = e.target as HTMLTextAreaElement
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
      <textarea
        className={cn(
          "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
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
Textarea.displayName = "Textarea"

export { Textarea }
