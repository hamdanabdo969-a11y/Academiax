import * as React from "react"
import { cn } from "@/lib/utils"

interface TooltipProps {
  children: React.ReactNode
  content: React.ReactNode
  side?: "top" | "bottom" | "left" | "right"
}

function Tooltip({ children, content, side = "top" }: TooltipProps) {
  const [show, setShow] = React.useState(false)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => setShow(true), 200)
  }
  const handleMouseLeave = () => {
    clearTimeout(timeoutRef.current)
    setShow(false)
  }

  return (
    <div className="relative inline-flex" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {children}
      {show && (
        <div
          className={cn(
            "absolute z-50 px-2 py-1 text-xs rounded-md bg-foreground text-background shadow-md whitespace-nowrap",
            side === "top" && "bottom-full left-1/2 -translate-x-1/2 mb-1",
            side === "bottom" && "top-full left-1/2 -translate-x-1/2 mt-1",
            side === "left" && "right-full top-1/2 -translate-y-1/2 mr-1",
            side === "right" && "left-full top-1/2 -translate-y-1/2 ml-1"
          )}
        >
          {content}
        </div>
      )}
    </div>
  )
}

export { Tooltip }
