import * as React from "react"
import { cn } from "@/lib/utils"

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string
  /**
   * Radix-style callback receiving the new boolean. The settings pages were
   * already passing this, but the component only read `onChange`, so those
   * toggles did nothing when clicked.
   */
  onCheckedChange?: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, id, onChange, onCheckedChange, ...props }, ref) => {
    return (
      <label htmlFor={id} className="flex cursor-pointer items-center gap-2">
        <div className="relative shrink-0">
          <input
            type="checkbox"
            id={id}
            ref={ref}
            className="peer sr-only"
            role="switch"
            onChange={(e) => {
              onChange?.(e)
              onCheckedChange?.(e.target.checked)
            }}
            {...props}
          />
          <div className={cn(
            "h-5 w-9 rounded-full border-2 border-input bg-input transition-colors",
            "peer-checked:bg-primary peer-checked:border-primary",
            "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
            "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
            // Logical inset + RTL-aware travel so the knob slides the right way
            // when the page direction flips.
            "after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:h-[13px] after:w-[13px] after:rounded-full after:bg-background after:transition-all",
            "peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4",
            className
          )} />
        </div>
        {label && <span className="text-sm">{label}</span>}
      </label>
    )
  }
)
Switch.displayName = "Switch"

export { Switch }
