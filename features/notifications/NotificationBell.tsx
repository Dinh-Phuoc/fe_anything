'use client'

import { useMemo, useState } from 'react'
import { BiBell } from 'react-icons/bi'
import { Tooltip } from '@/components/ui/tooltip'
import { RoundedButton } from '@/components/RoundedButton'
import { useGetUnreadCount } from '@/lib/api/notifications/notificationQuery'
import { NotificationDropdown } from './NotificationDropdown'
import NotificationBadge from '../../components/NotificationBadge'
import { cn } from 'cn'

export function NotificationBell({
    isDropdown = true,
    isButton = true,
    sizeIcon = '',
    sizeButton = 'size-8',
    badgeClassName = '',
}: {
    isDropdown?: boolean
    isButton?: boolean
    sizeIcon?: string
    sizeButton?: string
    badgeClassName?: string
}) {
    const [isOpen, setIsOpen] = useState(false)
    const { data: unreadCount } = useGetUnreadCount()
    const Component = isButton ? RoundedButton : 'span'

    const NodificationButton = useMemo(() => {
        return (
            <NotificationBadge count={unreadCount} className={badgeClassName}>
                <Component
                    onClick={() => setIsOpen(!isOpen)}
                    variant={!isDropdown ? 'ghost' : 'default'}
                    className={cn('relative', isButton ? sizeButton : '')}
                    aria-label="Notifications"
                >
                    <BiBell className={sizeIcon} />
                </Component>
            </NotificationBadge>
        )
    }, [isOpen, setIsOpen, unreadCount, Component, badgeClassName, isDropdown])

    if (!isDropdown) {
        return NodificationButton
    }

    return (
        <NotificationDropdown open={isOpen} onClose={() => setIsOpen(false)}>
            <Tooltip content={<p>Thông báo</p>} contentProps={{ side: 'bottom' }}>
                <div>{NodificationButton}</div>
            </Tooltip>
        </NotificationDropdown>
    )
}
