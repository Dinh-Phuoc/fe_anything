import { LinkInterface, ReactionType } from '@/features/create-post/postInterface'
import { UploadResult } from '../uploads/uploadInterface'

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
