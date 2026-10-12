'use client'

import {
    InfiniteData,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query'
import { ApiErrorResponse, WriteResponse } from '@/interfaces/responseInterfaces'
import { notificationApi } from './notificationApi'
import { notificationQueryKeys } from './notificationQueryKey'
import type {
    GroupedNotificationDto,
    CursorPaginatedNotificationsResponse,
    NotificationCursorPaginationMeta,
} from './notificationInterface'
import { ClientQuery } from '@/hooks/useClientQuery'

// Response types
type NotificationListResponse = CursorPaginatedNotificationsResponse
type NotificationListData = InfiniteData<NotificationListResponse>
type MarkAsReadRequest = string

// Infinite query for paginated notifications
export function useGetNotifications(clientQuery: ClientQuery) {
    return useInfiniteQuery({
        queryKey: [notificationQueryKeys.list[0], clientQuery],
        initialPageParam: undefined as string | undefined,
        queryFn: ({ pageParam }) =>
            notificationApi.getNotifications({
                ...clientQuery,
                cursor: pageParam,
            }),
        getNextPageParam: (lastPage) => {
            const pagination: NotificationCursorPaginationMeta = lastPage.cursorPagination
            if (pagination.hasNext && pagination.nextCursor) {
                return pagination.nextCursor
            }
            return undefined
        },
    })
}

export function useGetUnreadCount() {
    return useQuery<number, ApiErrorResponse>({
        queryKey: notificationQueryKeys.unreadCount,
        queryFn: () => notificationApi.getUnreadCount().then((res) => res.data),
        staleTime: 30 * 1000,
    })
}

// Mark single notification as read
export function useMarkAsRead() {
    const queryClient = useQueryClient()

    return useMutation<WriteResponse, ApiErrorResponse, MarkAsReadRequest>({
        mutationKey: notificationQueryKeys.markAsRead,
        mutationFn: (notificationId: string) => notificationApi.markAsRead(notificationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount })
            queryClient.setQueriesData(
                { queryKey: notificationQueryKeys.list },
                (old: NotificationListData | undefined) => markAllAsReadInCache(old),
            )
        },
    })
}

// Mark all notifications as read
export function useMarkAllAsRead() {
    const queryClient = useQueryClient()

    return useMutation<WriteResponse, ApiErrorResponse, void>({
        mutationKey: notificationQueryKeys.markAllAsRead,
        mutationFn: () => notificationApi.markAllAsRead(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount })
            queryClient.setQueriesData(
                { queryKey: notificationQueryKeys.list },
                (old: NotificationListData | undefined) => markAllAsReadInCache(old),
            )
        },
    })
}

// Helper function to mark all notifications as read in cache
function markAllAsReadInCache(
    old: NotificationListData | undefined,
): NotificationListData | undefined {
    if (!old?.pages) return old

    return {
        ...old,
        pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((group: GroupedNotificationDto) => ({
                ...group,
                isRead: true,
                notifications: group.notifications.map((n) => ({ ...n, isRead: true })),
            })),
        })),
    }
}

// Add notification to cache (for realtime)
export function useAddNotificationToCache() {
    const queryClient = useQueryClient()

    return (notification: GroupedNotificationDto['notifications'][number]) => {
        queryClient.setQueriesData(
            { queryKey: notificationQueryKeys.list },
            (old: NotificationListData | undefined) => {
                if (!old?.pages || old.pages.length === 0) return old

                const firstPage = old.pages[0]
                const newGroup = createGroupedNotification(notification)

                return {
                    ...old,
                    pages: [
                        {
                            ...firstPage,
                            data: [newGroup, ...firstPage.data],
                        },
                        ...old.pages.slice(1),
                    ],
                }
            },
        )

        queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount })
    }
}

// Create grouped notification from single notification
function createGroupedNotification(
    notification: GroupedNotificationDto['notifications'][number],
): GroupedNotificationDto {
    // Parse metadata
    let primaryPostId = ''
    let primaryCommentId: string | undefined = undefined

    if (notification.metadata) {
        try {
            const meta = JSON.parse(notification.metadata) as {
                postId?: string
                commentId?: string
            }
            primaryPostId = meta.postId ?? ''
            primaryCommentId = meta.commentId
        } catch {
            // ignore parse errors
        }
    }

    return {
        notifications: [notification],
        type: notification.type,
        metadata: notification.metadata,
        totalCount: 1,
        displayText: `${notification.actorUserName} đã tương tác bài viết của bạn`,
        primaryPostId,
        primaryCommentId,
        latestCreatedAt: notification.createdAt,
        isRead: notification.isRead,
    }
}
