import { UserProfile, FollowerUser, UpdateProfileRequest, ProfileInfo } from './usersInterface'
import { BaseApi } from '../baseApi'
import {
    CursorPaginatedResponse,
    ReadResponse,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post } from '@/features/create-post/postInterface'

export class UsersApi extends BaseApi {
    constructor() {
        super('/users')
    }

    async getProfile(
        params?: Record<string, string | number | boolean> | undefined,
    ): Promise<ReadResponse<UserProfile>> {
        return (await this.get(
            `/profile`,
            { params },
            { requireAuth: false },
        )) as ReadResponse<UserProfile>
    }

    async getUserProfile(userId: string): Promise<ReadResponse<UserProfile>> {
        return (await this.get(`/${userId}`, undefined, {
            requireAuth: true,
        })) as ReadResponse<UserProfile>
    }

    async followUser(userId: string): Promise<WriteResponse> {
        return await this.post(`/${userId}/follow`, {}, undefined, { requireAuth: true })
    }

    async unfollowUser(userId: string): Promise<WriteResponse> {
        return (await this.delete(`/${userId}/follow`, undefined, {
            requireAuth: true,
        })) as unknown as Promise<WriteResponse>
    }

    async getFollowers(
        userId: string,
        query?: ClientQuery,
    ): Promise<CursorPaginatedResponse<FollowerUser>> {
        return (await this.get(
            `/${userId}/followers`,
            { params: query },
            { requireAuth: true },
        )) as CursorPaginatedResponse<FollowerUser>
    }

    async getFollowing(
        userId: string,
        query?: ClientQuery,
    ): Promise<CursorPaginatedResponse<FollowerUser>> {
        return (await this.get(
            `/${userId}/following`,
            { params: query },
            { requireAuth: true },
        )) as CursorPaginatedResponse<FollowerUser>
    }

    async getUserPosts(
        userId: string,
        query?: ClientQuery,
    ): Promise<CursorPaginatedResponse<Post>> {
        return (await this.get(
            `/${userId}/posts`,
            { params: query },
            { requireAuth: true },
        )) as CursorPaginatedResponse<Post>
    }

    async getUserBookmarks(query?: ClientQuery): Promise<CursorPaginatedResponse<Post>> {
        return (await this.get(
            `/bookmarks`,
            { params: query },
            { requireAuth: true },
        )) as CursorPaginatedResponse<Post>
    }

    async updateProfile(data: UpdateProfileRequest): Promise<WriteResponse<ProfileInfo>> {
        return (await this.put(`/profile`, data, undefined, {
            requireAuth: true,
        })) as WriteResponse<ProfileInfo>
    }
}

export const usersApi = new UsersApi()
