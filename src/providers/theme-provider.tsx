"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="classic"
      enableSystem
      disableTransitionOnChange={false}
      themes={["light", "dark", "classic"]}
    >
      {children}
    </NextThemesProvider>
  )
}
