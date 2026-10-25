'use client'

import {
    InfiniteData,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query'
import {
    ApiErrorResponse,
    CursorPaginatedResponse,
    CursorPaginationMeta,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { notificationApi } from './notificationApi'
import { notificationQueryKeys } from './notificationQueryKey'
import type { GroupedNotificationDto } from './notificationInterface'
import { ClientQuery } from '@/hooks/useClientQuery'

// Response types
type NotificationListData = InfiniteData<CursorPaginatedResponse<GroupedNotificationDto>>
type MarkAsReadRequest = string

// Infinite query for paginated notifications
export function useGetNotifications(clientQuery: ClientQuery) {
    return useInfiniteQuery({
        queryKey: [...notificationQueryKeys.list],
        initialPageParam: undefined as string | undefined,
        queryFn: ({ pageParam }) =>
            notificationApi.getNotifications({
                ...clientQuery,
                cursor: pageParam,
            }),
        getNextPageParam: (lastPage) => {
            const pagination: CursorPaginationMeta = lastPage.cursorPagination
            if (pagination.hasNext && pagination.nextCursor) {
                return pagination.nextCursor
            }
            return undefined
        },
        staleTime: 5 * 60 * 1000,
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
