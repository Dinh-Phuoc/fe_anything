'use client'

import { type GroupedNotificationDto } from '@/lib/api/notifications/notificationInterface'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import ProfileAvatar from '@/features/auth/components/ProfileAvatar'
import DOMPurify from 'dompurify'
import Link from 'next/link'

interface NotificationItemProps {
    group: GroupedNotificationDto
    onRead: (notificationId: string) => void
}

export function NotificationItem({ group, onRead }: NotificationItemProps) {
    const router = useRouter()

    const handleClick = () => {
        if (!group.isRead) {
            onRead(group.firstNotification.id)
        }

        router.push(group.link)
    }

    const safeHtml = DOMPurify.sanitize(group.displayText)
    return (
        <Link
            href={group.link}
            onClick={(e) => {
                e.preventDefault()
                handleClick()
            }}
            className={`flex cursor-pointer w-full items-start gap-3 p-3 text-left transition-colors hover:bg-accent ${
                !group.isRead ? 'bg-blue-50/50' : ''
            }`}
        >
            {/* Avatar stack */}
            <div className="relative flex-shrink-0">
                <ProfileAvatar
                    avatarUrl={group.firstNotification.actorAvatarUrl}
                    userName={group.firstNotification.actorUserName}
                    onlyAvatar
                />
            </div>

            {/* Content */}
            <div className="flex-1 space-y-1">
                <p className="text-sm">
                    <span className="font-medium" dangerouslySetInnerHTML={{ __html: safeHtml }} />
                </p>
                <p className="text-xs text-muted-foreground">
                    {getTimeAgo(dayjs(group.latestCreatedAt))}
                </p>
            </div>

            {/* Unread indicator */}
            {!group.isRead && <Badge variant="secondary" className="h-2 w-2 rounded-full p-0" />}
        </Link>
    )
}
