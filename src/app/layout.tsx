import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { RootLayout } from "@/components/layouts/root-layout"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ExamFlow",
  description: "Modern online examination and assessment management platform",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body className={inter.className}>
        <RootLayout>{children}</RootLayout>
      </body>
    </html>
  )
}
