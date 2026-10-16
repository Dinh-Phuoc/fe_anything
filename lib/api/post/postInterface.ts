import { LinkInterface, ReactionType } from '@/features/create-post/postInterface'
import { UploadResult } from '../uploads/uploadInterface'
import { ClientQuery } from '@/hooks/useClientQuery'

export interface CreatePostRequest {
    content: string
    rating: number
    links?: LinkInterface[]
    images?: UploadResult[]
}

export interface ReactToPostRequest {
    reactionType: ReactionType
    postId: string
}

export interface BookmarkPostRequest {
    postId: string
    isBookmarked: boolean
}

export interface CreatePostCommentRequest {
    postId: string
    content: string
    rating: number
    parentCommentId?: string
}

export interface DeletePostCommentRequest {
    commentId: string
}

export interface ReactToCommentRequest {
    commentId: string
    reactionType: number // 0=Like, 1=Dislike
}

export interface GetPostCommentsRequest {
    postId: string
    clientQuery?: ClientQuery
}

export interface GetRepliesByParentCommentIdRequest {
    parentCommentId: string
    clientQuery?: ClientQuery
}
