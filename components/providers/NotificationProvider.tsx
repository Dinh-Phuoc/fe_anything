'use client'

import { useNotificationConnection } from '@/hooks/useNotificationConnection'

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    // Initialize SignalR connection for notifications
    useNotificationConnection()

    return <>{children}</>
}
