'use client'
import { MobileRoute } from '@/components/MobileRoute'
import { NotificationList } from '@/features/notifications/NotificationList'

export default function NotificationsPage() {
    return (
        <MobileRoute>
            <NotificationList />
        </MobileRoute>
    )
}
