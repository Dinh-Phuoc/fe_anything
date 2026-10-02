import {
    CursorPaginatedResponse,
    ReadResponse,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import { BookmarkPostRequest, CreatePostRequest, ReactToPostRequest } from './postInterface'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post } from '@/features/create-post/postInterface'

export class PostApi extends BaseApi {
    constructor() {
        super('/posts')
    }

    async createPost(post: CreatePostRequest): Promise<WriteResponse> {
        return await this.post('/create', post, undefined, {
            requireAuth: true,
        })
    }

    async getPostById(id: string): Promise<ReadResponse<Post>> {
        return await this.get(`/${id}`)
    }

    async getCommentsByPostId(postId: string): Promise<ReadResponse<Comment[]>> {
        return await this.get(`/comments/${postId}`)
    }

    async getPosts(query?: ClientQuery): Promise<CursorPaginatedResponse<Post>> {
        return await this.get(`/`, { params: query })
    }

    async reactToPost(data: ReactToPostRequest): Promise<WriteResponse> {
        return await this.post(
            `/react/${data.postId}`,
            { reactionType: data.reactionType },
            undefined,
            {
                requireAuth: true,
            },
        )
    }

    async bookmarkPost(payload: BookmarkPostRequest): Promise<WriteResponse> {
        return await this.post(
            `/bookmark/${payload.postId}`,
            { isBookmarked: payload.isBookmarked },
            undefined,
            {
                requireAuth: true,
            },
        )
    }
}

export const postApi = new PostApi()
