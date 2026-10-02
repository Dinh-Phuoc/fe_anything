import { InfiniteData, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import {
    ApiErrorResponse,
    WriteResponse,
    UseMutationOpts,
    CursorPaginatedResponse,
    UseQueryOpts,
    ReadResponse,
} from '@/interfaces/responseInterfaces'
import { PostQueryKey } from './postQueryKey'
import { postApi } from './postApi'
import { BookmarkPostRequest, CreatePostRequest, ReactToPostRequest } from './postInterface'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post } from '@/features/create-post/postInterface'

export const useCreatePost = (options?: UseMutationOpts) => {
    return useMutation<WriteResponse, ApiErrorResponse, CreatePostRequest>({
        mutationKey: [PostQueryKey.CREATE_POST],
        mutationFn: (data) => postApi.createPost(data),
        ...options,
    })
}

export const useGetPostById = (id: string, options?: UseQueryOpts<Post>) => {
    return useQuery<ReadResponse<Post>, ApiErrorResponse>({
        queryKey: [PostQueryKey.GET_POST_BY_ID, id],
        queryFn: () => postApi.getPostById(id),
        ...options,
    })
}

export const useGetCommentsByPostId = (postId: string, options?: UseQueryOpts<Comment[]>) => {
    return useQuery<ReadResponse<Comment[]>, ApiErrorResponse>({
        queryKey: [PostQueryKey.GET_COMMENTS_BY_POST_ID, postId],
        queryFn: () => postApi.getCommentsByPostId(postId),
        ...options,
    })
}

interface UseInfiniteQueryOpts {
    enabled?: boolean
}

export const useGetPostsInfinite = (clientQuery: ClientQuery, options?: UseInfiniteQueryOpts) => {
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
        ...options,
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
    return useMutation<WriteResponse, ApiErrorResponse, BookmarkPostRequest>({
        mutationKey: [PostQueryKey.BOOKMARK_POST],
        mutationFn: (payload) => postApi.bookmarkPost(payload),
        ...options,
    })
}
