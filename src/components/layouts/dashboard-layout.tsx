"use client"

import { Sidebar } from "./sidebar"
import { Navbar } from "./navbar"
import { ProtectedRoute } from "@/components/auth/protected-route"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen">
        <Sidebar />
        {/* No side margin here: from md up the sidebar is an in-flow flex child
            that reserves its own width, and below md it is an overlay drawer that
            should not displace the content at all. The old unconditional
            ms-[280px] pushed most of every page off the side of a phone screen.
            `min-w-0` stops a wide table from stretching the row. */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar />
          <main className="flex-1 p-4 sm:p-5 md:p-6 lg:p-8">
            <div className="content-shell">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
