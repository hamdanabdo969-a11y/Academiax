import { describe, it, expect, beforeEach } from "vitest"
import { useNotificationStore } from "./notification-store"

describe("Unit: store/notification-store.ts", () => {
  beforeEach(() => {
    useNotificationStore.setState({ notifications: [], unreadCount: 0 })
  })

  it("sets notifications and calculates unread count", () => {
    const sample = [
      { id: "n-1", userId: "u-1", title: "Exam scheduled", message: "Date: Jun 20", type: "info" as const, read: false, createdAt: new Date() },
      { id: "n-2", userId: "u-1", title: "Grade posted", message: "Score: 90%", type: "success" as const, read: true, createdAt: new Date() },
    ]

    useNotificationStore.getState().setNotifications(sample)
    expect(useNotificationStore.getState().notifications.length).toBe(2)
    expect(useNotificationStore.getState().unreadCount).toBe(1)
  })

  it("adds a new notification and increments unread count", () => {
    useNotificationStore.getState().addNotification({
      id: "n-new",
      userId: "u-1",
      title: "New Course",
      message: "Enrolled in ML",
      type: "info",
      read: false,
      createdAt: new Date(),
    })

    expect(useNotificationStore.getState().notifications.length).toBe(1)
    expect(useNotificationStore.getState().unreadCount).toBe(1)
  })

  it("marks a notification as read and decrements unread count", () => {
    useNotificationStore.setState({
      notifications: [
        { id: "n-1", userId: "u-1", title: "T1", message: "M1", type: "info", read: false, createdAt: new Date() },
        { id: "n-2", userId: "u-1", title: "T2", message: "M2", type: "info", read: false, createdAt: new Date() },
      ],
      unreadCount: 2,
    })

    useNotificationStore.getState().markAsRead("n-1")
    expect(useNotificationStore.getState().notifications[0].read).toBe(true)
    expect(useNotificationStore.getState().unreadCount).toBe(1)
  })

  it("marks all notifications as read", () => {
    useNotificationStore.setState({
      notifications: [
        { id: "n-1", userId: "u-1", title: "T1", message: "M1", type: "info", read: false, createdAt: new Date() },
        { id: "n-2", userId: "u-1", title: "T2", message: "M2", type: "info", read: false, createdAt: new Date() },
      ],
      unreadCount: 2,
    })

    useNotificationStore.getState().markAllAsRead()
    expect(useNotificationStore.getState().unreadCount).toBe(0)
    expect(useNotificationStore.getState().notifications.every((n) => n.read)).toBe(true)
  })
})
