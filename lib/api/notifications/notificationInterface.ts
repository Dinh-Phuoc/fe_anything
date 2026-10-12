export enum NotificationType {
    CommentOnPost = 0,
    LikePost = 1,
    DislikePost = 2,
}

// Metadata interfaces
export interface INotificationMetadata {
    postId: string
}

export interface CommentOnPostMetadata extends INotificationMetadata {
    commentId: string
}

export interface LikePostMetadata extends INotificationMetadata {
    postId: string
}

export interface DislikePostMetadata extends INotificationMetadata {
    postId: string
}

// DTO for individual notification
export interface NotificationDto {
    id: string
    actorUserId: string
    actorUserName: string
    actorAvatarUrl?: string
    type: NotificationType
    metadata?: string
    isRead: boolean
    createdAt: string
}

// Grouped notification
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

// Cursor pagination meta (optional nextCursor)
export interface NotificationCursorPaginationMeta {
    nextCursor?: string
    hasNext: boolean
}

// Cursor paginated response
export interface CursorPaginatedNotificationsResponse {
    data: GroupedNotificationDto[]
    cursorPagination: NotificationCursorPaginationMeta
}

// Backend API response wrapper
export interface NotificationApiResponse<T> {
    statusCode: number
    message: string
    success: boolean
    data: T
    error?: string | null
    errors?: string[] | null
}

// Parse metadata helpers
export function parseMetadata<T extends INotificationMetadata>(
    metadata: string | undefined,
): T | null {
    if (!metadata) return null
    try {
        return JSON.parse(metadata) as T
    } catch {
        return null
    }
}

export function getPostIdFromMetadata(metadata: string | undefined): string | null {
    const parsed = parseMetadata<{ postId: string }>(metadata)
    return parsed?.postId ?? null
}
