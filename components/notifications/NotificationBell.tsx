'use client'

import { useState } from 'react'
import { BiBell } from 'react-icons/bi'
import { Tooltip } from '@/components/ui/tooltip'
import { RoundedButton } from '@/components/RoundedButton'
import { useGetUnreadCount } from '@/lib/api/notifications/notificationQuery'
import { NotificationDropdown } from './NotificationDropdown'
import NotificationBadge from '../NotificationBadge'

export function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false)
    const { data: unreadCount } = useGetUnreadCount()

    return (
        <NotificationDropdown open={isOpen} onOpenChange={setIsOpen}>
            <Tooltip content={<p>Thông báo</p>} contentProps={{ side: 'bottom' }}>
                <NotificationBadge count={unreadCount ?? 0}>
                    <RoundedButton
                        onClick={() => setIsOpen(!isOpen)}
                        className="relative"
                        aria-label="Notifications"
                    >
                        <BiBell className="size-5" />
                    </RoundedButton>
                </NotificationBadge>
            </Tooltip>
        </NotificationDropdown>
    )
}
