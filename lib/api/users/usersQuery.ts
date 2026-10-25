import {
    InfiniteData,
    useInfiniteQuery,
    useMutation,
    useQuery,
    UseQueryOptions,
} from '@tanstack/react-query'
import { usersApi } from './usersApi'
import { UsersQueryKey } from './usersQueryKey'
import {
    ApiErrorResponse,
    CursorPaginatedResponse,
    ReadResponse,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { UserProfile, FollowerUser, UpdateProfileRequest, ProfileInfo } from './usersInterface'

type UseGetProfileQueryOptions = Omit<
    UseQueryOptions<ReadResponse<UserProfile>, ApiErrorResponse>,
    'queryKey' | 'queryFn'
>

export const useGetProfile = (
    params?: Record<string, string | number | boolean> | undefined,
    options?: UseGetProfileQueryOptions,
) => {
    return useQuery<ReadResponse<UserProfile>, ApiErrorResponse>({
        queryKey: [UsersQueryKey.GET_PROFILE, params],
        queryFn: () => usersApi.getProfile(params),
        staleTime: 5 * 60 * 1000,
        ...options,
    })
}

export const useGetUserProfile = (userId: string, options?: UseGetProfileQueryOptions) => {
    return useQuery<ReadResponse<UserProfile>, ApiErrorResponse>({
        queryKey: [UsersQueryKey.GET_USER_PROFILE, userId],
        queryFn: () => usersApi.getUserProfile(userId),
        staleTime: 5 * 60 * 1000,
        ...options,
    })
}

export const useFollowUser = () => {
    return useMutation<WriteResponse, ApiErrorResponse, string>({
        mutationKey: [UsersQueryKey.FOLLOW_USER],
        mutationFn: (userId) => usersApi.followUser(userId),
    })
}

export const useUnfollowUser = () => {
    return useMutation<WriteResponse, ApiErrorResponse, string>({
        mutationKey: [UsersQueryKey.UNFOLLOW_USER],
        mutationFn: (userId) => usersApi.unfollowUser(userId),
    })
}

export const useGetFollowers = (userId: string, options?: { enabled?: boolean }) => {
    return useInfiniteQuery<
        CursorPaginatedResponse<FollowerUser>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<FollowerUser>, string | null>,
        [UsersQueryKey.GET_FOLLOWERS, string],
        string | null
    >({
        queryKey: [UsersQueryKey.GET_FOLLOWERS, userId],
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            usersApi.getFollowers(userId, { cursor: pageParam, pageSize: 20 }),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        enabled: options?.enabled ?? true,
        staleTime: 5 * 60 * 1000,
    })
}

export const useGetFollowing = (userId: string, options?: { enabled?: boolean }) => {
    return useInfiniteQuery<
        CursorPaginatedResponse<FollowerUser>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<FollowerUser>, string | null>,
        [UsersQueryKey.GET_FOLLOWING, string],
        string | null
    >({
        queryKey: [UsersQueryKey.GET_FOLLOWING, userId],
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            usersApi.getFollowing(userId, { cursor: pageParam, pageSize: 20 }),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        enabled: options?.enabled ?? true,
        staleTime: 5 * 60 * 1000,
    })
}

export const useUpdateProfile = () => {
    return useMutation<WriteResponse<ProfileInfo>, ApiErrorResponse, UpdateProfileRequest>({
        mutationKey: [UsersQueryKey.UPDATE_PROFILE],
        mutationFn: (request) => usersApi.updateProfile(request),
    })
}
