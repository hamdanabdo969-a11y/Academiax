"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      // Default theme is Classic (the black-and-white "answer sheet" look):
      // first-time visitors — including anyone opening the shared Vercel link —
      // always land on Classic unless they previously picked another theme.
      // `enableSystem` only keeps System as a choice in the theme menu.
      defaultTheme="classic"
      enableSystem
      disableTransitionOnChange={false}
      themes={["light", "dark", "classic"]}
    >
      {children}
    </NextThemesProvider>
  )
}
