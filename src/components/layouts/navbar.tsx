"use client"

import { Menu, Bell, LogOut, Settings, User } from "lucide-react"
import { useAppStore } from "@/store/app-store"
import { useAuthStore } from "@/store/auth-store"
import { useNotificationStore } from "@/store/notification-store"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { LanguageToggle } from "@/components/shared/language-toggle"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { useTranslation } from "@/hooks/use-translation"
import { getRoleSegment } from "@/constants"
import { useEffect } from "react"
import Link from "next/link"

export function Navbar() {
  const { t } = useTranslation()
  const { setSidebarOpen } = useAppStore()
  const { user, logout } = useAuthStore()
  const { unreadCount, fetchNotifications } = useNotificationStore()

  useEffect(() => {
    if (user) fetchNotifications(user.id)
  }, [user, fetchNotifications])

  // Profile/settings/notifications live under the role's own section, so these
  // links have to be built from the signed-in role rather than pointing at the
  // bare /profile, /settings and /notifications paths.
  const segment = getRoleSegment(user?.role)
  const profileHref = `/${segment}/profile`
  const settingsHref = `/${segment}/settings`
  const notificationsHref = `/${segment}/notifications`

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-1 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:gap-2 sm:px-4 md:px-6">
      {/* Rendered via CSS rather than a JS media-query hook so it is correct on
          the very first paint instead of popping in after hydration. */}
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 md:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label={t("sidebar.openMenu")}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1" />

      <LanguageToggle />
      <ThemeToggle />

      <Link href={notificationsHref} className="shrink-0">
        <Button variant="ghost" size="icon" className="relative" aria-label={t("nav.notifications")}>
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge variant="destructive" className="absolute -top-1 end-0 flex h-4 w-4 items-center justify-center p-0 text-[10px]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="shrink-0 rounded-full" aria-label={t("common.profile")}>
            <Avatar
              src={user?.avatar}
              alt={user?.name}
              fallback={user?.name?.charAt(0)}
              size="sm"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 max-w-[calc(100vw-1.5rem)]">
          <div className="px-2 py-1.5">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={profileHref} className="flex w-full items-center gap-2">
              <User className="h-4 w-4" /> {t("common.profile")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={settingsHref} className="flex w-full items-center gap-2">
              <Settings className="h-4 w-4" /> {t("common.settings")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="flex items-center gap-2">
            <LogOut className="h-4 w-4" /> {t("common.logOut")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
