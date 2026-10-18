import useClientQuery from '@/hooks/useClientQuery'
import { GroupedNotificationDto } from '@/lib/api/notifications/notificationInterface'
import {
    useGetNotifications,
    useMarkAllAsRead,
    useMarkAsRead,
} from '@/lib/api/notifications/notificationQuery'
import { BiCheckDouble, BiLoader } from 'react-icons/bi'
import { Button } from '../../components/ui/button'
import { NotificationItem } from './NotificationItem'
import EmptyData from '../../components/EmptyData'
import { cn } from '@/lib/utils'

export function NotificationList({ isMenuDropdown = false }: { isMenuDropdown?: boolean }) {
    const { clientQuery } = useClientQuery()
    const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
        useGetNotifications(clientQuery)
    const markAsRead = useMarkAsRead()
    const markAllAsRead = useMarkAllAsRead()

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
        <div
            className={cn(
                'overflow-hidden bg-background',
                !isMenuDropdown
                    ? 'h-full'
                    : 'absolute right-0 top-full z-50 rounded-xl border shadow-lg mt-2 w-80',
            )}
        >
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
            <div
                className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-black/20"
                onScroll={handleScroll}
            >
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
                                key={group.firstNotification.id}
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
    )
}
