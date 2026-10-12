// Query keys for notifications
export const notificationQueryKeys = {
    list: ['notifications', 'list'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
    markAsRead: ['notifications', 'mark-as-read'] as const,
    markAllAsRead: ['notifications', 'mark-all-as-read'] as const,
} as const
