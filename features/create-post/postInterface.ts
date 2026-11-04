import { UploadResult } from '@/lib/api/uploads/uploadInterface'

export interface Post {
    id: string
    content: string
    author: PostAuthor
    rating: number
    likeCount: number
    dislikeCount: number
    commentCount: number
    myReaction: ReactionType | null
    isBookmarked: boolean
    createdAt: Date
    links: LinkInterface[]
    images: UploadResult[]
    status: string
}

export enum ReactionType {
    Like,
    Dislike,
}

export interface PostAuthor {
    id: string
    userName: string
    avatarUrl?: string
}

export interface LinkInterface {
    id?: string
    url: string
    type: PostLinkType
}

export enum PostLinkType {
    GoogleMaps,
    GrabFood,
    ShopeeFood,
    Website,
    Facebook,
    Instagram,
    TikTok,
    Youtube,
    Other,
}

export interface PostComment {
    id: string
    postId: string
    content: string
    parentCommentId?: string
    author: PostCommentAuthor
    likeCount: number
    dislikeCount: number
    rating: number
    status?: string
    replyCount: number
    myReaction?: number // 0=Like, 1=Dislike, undefined=No reaction
    createdAt: Date
    replies?: PostComment[]
}

export interface PostCommentAuthor {
    id: string
    userName: string
    avatarUrl: string
}

export const MAX_IMAGES = 10
export const MAX_IMAGE_SIZE_MB = 5
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp' as const
export const MAX_CONTENT_LENGTH = 3000
export const MAX_LINKS = 10
