'use client'

import {
    useGetNotifications,
    useMarkAsRead,
    useMarkAllAsRead,
} from '@/lib/api/notifications/notificationQuery'
import type { GroupedNotificationDto } from '@/lib/api/notifications/notificationInterface'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BiCheckDouble, BiLoader } from 'react-icons/bi'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/vi'
import EmptyData from '../EmptyData'
import useClientQuery from '@/hooks/useClientQuery'

dayjs.extend(relativeTime)
dayjs.locale('vi')

interface NotificationDropdownProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    children: React.ReactNode
}

interface NotificationItemProps {
    group: GroupedNotificationDto
    onRead: (notificationId: string) => void
}

function NotificationItem({ group, onRead }: NotificationItemProps) {
    const router = useRouter()
    const firstNotification = group.notifications[0]

    const handleClick = () => {
        if (!firstNotification.isRead) {
            onRead(firstNotification.id)
        }
        router.push(`/post/${group.primaryPostId}`)
    }

    // Get actor avatars (up to 3)
    const avatars = group.notifications.slice(0, 3)

    return (
        <button
            onClick={handleClick}
            className={`flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-accent ${
                !group.isRead ? 'bg-blue-50/50' : ''
            }`}
        >
            {/* Avatar stack */}
            <div className="relative flex-shrink-0">
                {avatars.length === 1 ? (
                    <Avatar size="sm">
                        <AvatarImage src={firstNotification.actorAvatarUrl} />
                        <AvatarFallback>
                            {firstNotification.actorUserName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                ) : (
                    <div className="relative flex -space-x-2">
                        {avatars.map((n) => (
                            <Avatar key={n.id} size="sm" className="ring-2 ring-background">
                                <AvatarImage src={n.actorAvatarUrl} />
                                <AvatarFallback className="text-xs">
                                    {n.actorUserName.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        ))}
                        {group.totalCount > 3 && (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-medium ring-2 ring-background">
                                +{group.totalCount - 3}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 space-y-1">
                <p className="text-sm">
                    <span className="font-medium">{group.displayText}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                    {dayjs(group.latestCreatedAt).fromNow()}
                </p>
            </div>

            {/* Unread indicator */}
            {!group.isRead && <Badge variant="secondary" className="h-2 w-2 rounded-full p-0" />}
        </button>
    )
}

export function NotificationDropdown({ open, onOpenChange, children }: NotificationDropdownProps) {
    const router = useRouter()
    const { clientQuery } = useClientQuery()
    const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
        useGetNotifications(clientQuery)
    const markAsRead = useMarkAsRead()
    const markAllAsRead = useMarkAllAsRead()

    const handleOpenChange = (newOpen: boolean) => {
        onOpenChange(newOpen)
    }

    const handleMarkAsRead = (notificationId: string) => {
        markAsRead.mutate(notificationId)
    }

    const handleMarkAllAsRead = () => {
        markAllAsRead.mutate()
    }

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.target as HTMLDivElement
        if (target.scrollHeight - target.scrollTop <= target.clientHeight + 100) {
            if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage()
            }
        }
    }

    // Flatten all groups from pages
    const allGroups: GroupedNotificationDto[] = data?.pages.flatMap((page) => page.data) ?? []

    const hasUnreadGroups = allGroups.some((g) => !g.isRead)

    return (
        <div className="relative">
            {children}
            {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border bg-background shadow-lg">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b p-3">
                        <h3 className="font-semibold">Thông báo</h3>
                        {data && hasUnreadGroups && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleMarkAllAsRead}
                                disabled={markAllAsRead.isPending}
                                className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
                            >
                                <BiCheckDouble className="mr-1" />
                                Đánh dấu tất cả đã đọc
                            </Button>
                        )}
                    </div>

                    {/* Content */}
                    <div className="max-h-96 overflow-y-auto" onScroll={handleScroll}>
                        {isLoading ? (
                            <div className="flex items-center justify-center p-8">
                                <BiLoader className="size-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : error ? (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                                Không thể tải thông báo
                            </div>
                        ) : allGroups.length > 0 ? (
                            <div className="divide-y">
                                {allGroups.map((group) => (
                                    <NotificationItem
                                        key={group.notifications[0].id}
                                        group={group}
                                        onRead={handleMarkAsRead}
                                    />
                                ))}
                                {isFetchingNextPage && (
                                    <div className="flex items-center justify-center p-4">
                                        <BiLoader className="size-5 animate-spin text-muted-foreground" />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <EmptyData description="Không có thông báo nào" />
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
