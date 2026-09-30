import { InfiniteData, useInfiniteQuery, useMutation } from '@tanstack/react-query'
import {
    ApiErrorResponse,
    WriteResponse,
    UseMutationOpts,
    CursorPaginatedResponse,
} from '@/interfaces/responseInterfaces'
import { PostQueryKey } from './postQueryKey'
import { postApi } from './postApi'
import { CreatePostRequest, ReactToPostRequest } from './postInterface'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post } from '@/features/create-post/postInterface'

export const useCreatePost = (options?: UseMutationOpts) => {
    return useMutation<WriteResponse, ApiErrorResponse, CreatePostRequest>({
        mutationKey: [PostQueryKey.CREATE_POST],
        mutationFn: (data) => postApi.createPost(data),
        ...options,
    })
}

export const useGetPostsInfinite = (clientQuery: ClientQuery) => {
    return useInfiniteQuery<
        CursorPaginatedResponse<Post>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<Post>, string | null>,
        ['posts', ClientQuery],
        string | null
    >({
        queryKey: ['posts', clientQuery],

        initialPageParam: null,

        queryFn: ({ pageParam }) =>
            postApi.getPosts({
                ...clientQuery,
                cursor: pageParam,
            }),

        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
    })
}

export const useReactToPost = (options?: UseMutationOpts) => {
    return useMutation<WriteResponse, ApiErrorResponse, ReactToPostRequest>({
        mutationKey: [PostQueryKey.REACT_TO_POST],
        mutationFn: (data) => postApi.reactToPost(data),
        ...options,
    })
}

export const useBookmarkPost = (options?: UseMutationOpts) => {
    return useMutation<WriteResponse, ApiErrorResponse, string>({
        mutationKey: [PostQueryKey.BOOKMARK_POST],
        mutationFn: (postId) => postApi.bookmarkPost(postId),
        ...options,
    })
}
