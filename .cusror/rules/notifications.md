# Notification System Rules - Frontend

## Áp dụng chung

Follow rules trong: `api-client-standard.md`

## Notification-specific Rules

### 1. Types

```typescript
export enum NotificationType {
    CommentOnPost = 0,
    LikePost = 1,
    DislikePost = 2,
}

export interface GroupedNotificationDto {
    notifications: NotificationDto[]
    type: NotificationType
    metadata?: string
    totalCount: number
    displayText: string
    primaryPostId: string
    primaryCommentId?: string
    latestCreatedAt: string
    isRead: boolean
}

interface CursorPaginatedResponse<T> {
    data: T[]
    cursorPagination: {
        nextCursor?: string
        hasNext: boolean
    }
}
```

### 2. Infinite Query Pattern

```typescript
export function useGetNotifications(limit: number = 20) {
    return useInfiniteQuery({
        queryKey: ['notifications', 'list', { limit }],
        queryFn: ({ pageParam }) =>
            notificationApi.getNotifications({ cursor: pageParam, limit }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) => {
            const pagination = lastPage?.cursorPagination
            if (pagination?.hasNext && pagination.nextCursor) {
                return pagination.nextCursor
            }
            return undefined
        },
        select: (data) => ({
            pages: data.pages.map((page) => page.data ?? []),
            pageParams: data.pageParams,
        }),
    })
}
```

### 3. Query Keys

```typescript
// KHÔNG dùng factory function nếu không tương thích với queryClient
queryKey: ['notifications', 'list', { limit }]  // ✅
queryKey: notificationQueryKeys.notifications(limit)  // ❌ Có thể gây lỗi
```

### 4. Components

| Component | File |
|-----------|------|
| Bell Icon | `components/notifications/NotificationBell.tsx` |
| Dropdown | `components/notifications/NotificationDropdown.tsx` |

### 5. Cấu trúc file

```
lib/api/notifications/
├── notificationInterface.ts  # Types + metadata helpers
├── notificationApi.ts       # API client
└── notificationQuery.ts     # React Query hooks

components/notifications/
├── NotificationBell.tsx
└── NotificationDropdown.tsx
```
