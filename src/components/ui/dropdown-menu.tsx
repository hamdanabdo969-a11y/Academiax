import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

interface DropdownMenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null)

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext)
  if (!context) throw new Error("DropdownMenu components must be used within a DropdownMenu")
  return context
}

interface DropdownMenuProps {
  children: React.ReactNode
}

function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div ref={ref} className="relative inline-block text-start">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  )
}

interface DropdownMenuTriggerProps {
  children: React.ReactNode
  asChild?: boolean
  className?: string
}

const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, DropdownMenuTriggerProps & React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, className, asChild = false, onClick, ...props }, ref) => {
    const { open, setOpen } = useDropdownMenu()
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        ref={ref}
        className={cn("", className)}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(e)
          setOpen(!open)
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
DropdownMenuTrigger.displayName = "DropdownMenuTrigger"

interface DropdownMenuContentProps {
  children: React.ReactNode
  align?: "start" | "end"
  className?: string
}

const DropdownMenuContent = React.forwardRef<HTMLDivElement, DropdownMenuContentProps & React.HTMLAttributes<HTMLDivElement>>(
  ({ children, align = "start", className, ...props }, ref) => {
    const { open } = useDropdownMenu()
    if (!open) return null
    return (
      <div
        ref={ref}
        className={cn(
          // `max-w-[calc(100vw-1rem)]` keeps the panel inside the viewport on a
          // narrow phone instead of pushing the page sideways.
          "absolute z-50 mt-1 min-w-[12rem] max-w-[calc(100vw-1rem)] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
          align === "end" ? "end-0" : "start-0",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
DropdownMenuContent.displayName = "DropdownMenuContent"

interface DropdownMenuItemProps {
  children: React.ReactNode
  className?: string
  /** Render the child element directly, so a <Link> can be the whole hit target. */
  asChild?: boolean
  disabled?: boolean
}

const DropdownMenuItem = React.forwardRef<HTMLDivElement, DropdownMenuItemProps & React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, asChild = false, disabled, onClick, onKeyDown, ...props }, ref) => {
    const { setOpen } = useDropdownMenu()
    const Comp = asChild ? Slot : "div"

    const close = () => {
      if (!disabled) setOpen(false)
    }

    return (
      <Comp
        ref={ref}
        className={cn(
          "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground",
          disabled && "pointer-events-none opacity-50",
          className
        )}
        role="menuitem"
        aria-disabled={disabled || undefined}
        onClick={(e: React.MouseEvent<HTMLDivElement>) => {
          if (disabled) return
          onClick?.(e)
          close()
        }}
        // Menu items are divs, so Enter/Space have to be wired up by hand to
        // keep the menu operable from the keyboard.
        onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(e)
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).click()
          }
        }}
        tabIndex={disabled ? -1 : 0}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
DropdownMenuItem.displayName = "DropdownMenuItem"

function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("-mx-1 my-1 h-px bg-muted", className)} />
}

function DropdownMenuLabel({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-2 py-1.5 text-sm font-semibold", className)} {...props}>
      {children}
    </div>
  )
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel }
