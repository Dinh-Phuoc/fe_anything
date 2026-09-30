import { CursorPaginatedResponse, WriteResponse } from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import { CreatePostRequest, ReactToPostRequest } from './postInterface'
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

    async bookmarkPost(postId: string): Promise<WriteResponse> {
        return await this.post(`/bookmark/${postId}`, undefined, undefined, {
            requireAuth: true,
        })
    }
}

export const postApi = new PostApi()
