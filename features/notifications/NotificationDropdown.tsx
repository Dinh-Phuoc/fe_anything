'use client'

import 'dayjs/locale/vi'
import { NotificationList } from './NotificationList'

interface NotificationDropdownProps {
    open: boolean
    children: React.ReactNode
    onClose: () => void
}

export function NotificationDropdown({ open, children, onClose }: NotificationDropdownProps) {
    return (
        <div className="relative">
            {children}
            {open && (
                <div
                    className="fixed inset-0 z-50 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
                    onClick={onClose}
                />
            )}
            {open && <NotificationList isMenuDropdown />}
        </div>
    )
}
