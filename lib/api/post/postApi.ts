import {
    CursorPaginatedResponse,
    ReadResponse,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import {
    BookmarkPostRequest,
    CreatePostCommentRequest,
    CreatePostRequest,
    DeletePostCommentRequest,
    GetPostCommentsRequest,
    GetRepliesByParentCommentIdRequest,
    ReactToCommentRequest,
    ReactToPostRequest,
} from './postInterface'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post, PostComment } from '@/features/create-post/postInterface'

export class PostApi extends BaseApi {
    constructor() {
        super('/posts')
    }

    // Posts
    async createPost(post: CreatePostRequest): Promise<WriteResponse> {
        return await this.post('/create', post, undefined, {
            requireAuth: true,
        })
    }

    async markPostViewed(postId: string): Promise<WriteResponse> {
        return await this.post(`/view/${postId}`, {}, undefined, {
            requireAuth: true,
        })
    }

    async getPostById(id: string): Promise<ReadResponse<Post>> {
        return (await this.get(`/${id}`)) as ReadResponse<Post>
    }

    async getPosts(query?: ClientQuery): Promise<CursorPaginatedResponse<Post>> {
        return (await this.get(
            `/`,
            { params: query },
            { requireAuth: true },
        )) as CursorPaginatedResponse<Post>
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

    async getBookmarks(query?: ClientQuery): Promise<CursorPaginatedResponse<Post>> {
        return (await this.get(
            `/bookmarks`,
            { params: query },
            { requireAuth: true },
        )) as CursorPaginatedResponse<Post>
    }

    // Comments
    async getCommentsByPostId(
        request: GetPostCommentsRequest,
    ): Promise<CursorPaginatedResponse<PostComment>> {
        return (await this.get(`/comments/${request.postId}`, {
            params: request.clientQuery,
        })) as CursorPaginatedResponse<PostComment>
    }

    async getRepliesByParentCommentId(
        request: GetRepliesByParentCommentIdRequest,
    ): Promise<CursorPaginatedResponse<PostComment>> {
        return (await this.get(`/comments/replies/${request.parentCommentId}`, {
            params: request.clientQuery,
        })) as CursorPaginatedResponse<PostComment>
    }

    async createPostComment(request: CreatePostCommentRequest): Promise<WriteResponse> {
        const { postId, ...rest } = request
        return await this.post(`/comments/${postId}`, rest, undefined, {
            requireAuth: true,
        })
    }

    async deletePostComment(request: DeletePostCommentRequest): Promise<WriteResponse> {
        return await this.delete(`/comments/${request.commentId}`, undefined, {
            requireAuth: true,
        })
    }

    async reactToComment(request: ReactToCommentRequest): Promise<WriteResponse> {
        return await this.post(
            `/comments/${request.commentId}/react`,
            {
                reactionType: request.reactionType,
            },
            undefined,
            {
                requireAuth: true,
            },
        )
    }
}

export const postApi = new PostApi()
