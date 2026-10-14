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
// DTO for marking read (minimal payload)
export interface NotificationDto {
    id: string
    isRead: boolean
}

export interface NotificationHubResponse {
    id: string
    actorAvatarUrl: string | null
    actorUserId: string
    actorUserName: string
    createdAt: string
    displayText: string
    isRead: boolean
    link: string
    metadata: string
    type: NotificationType
}

// First notification info for display
export interface FirstNotificationInfo {
    id: string
    actorUserName: string
    actorAvatarUrl?: string
}

// Grouped notification
export interface GroupedNotificationDto {
    firstNotification: FirstNotificationInfo
    notifications: NotificationDto[]
    type: NotificationType
    totalCount: number
    displayText: string
    link: string
    latestCreatedAt: string
    isRead: boolean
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
