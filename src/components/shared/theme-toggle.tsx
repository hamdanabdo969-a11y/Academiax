"use client"

import { useTheme } from "next-themes"
import { Moon, Sun, Monitor, BookOpen } from "lucide-react"
import { useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  // False during server render and hydration, true afterwards: the stored
  // theme is only known in the browser, so the real icon waits until then.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" disabled>
        <Sun className="h-4 w-4" />
      </Button>
    )
  }

  const current = theme === "system" ? resolvedTheme : theme

  const icon = theme === "classic" ? (
    <BookOpen className="h-4 w-4" />
  ) : current === "dark" ? (
    <Moon className="h-4 w-4" />
  ) : (
    <Sun className="h-4 w-4" />
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          {icon}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="h-4 w-4 me-2" /> Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="h-4 w-4 me-2" /> Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="h-4 w-4 me-2" /> System
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("classic")}>
          <BookOpen className="h-4 w-4 me-2" /> Classic
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
