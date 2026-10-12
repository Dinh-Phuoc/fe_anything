import {
    InfiniteData,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query'
import {
    ApiErrorResponse,
    WriteResponse,
    UseMutationOpts,
    CursorPaginatedResponse,
    UseQueryOpts,
    ReadResponse,
} from '@/interfaces/responseInterfaces'
import { PostQueryKey, postQueryKeys } from './postQueryKey'
import { postApi } from './postApi'
import {
    BookmarkPostRequest,
    CreatePostCommentRequest,
    CreatePostRequest,
    GetPostCommentsRequest,
    ReactToPostRequest,
} from './postInterface'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post, PostComment } from '@/features/create-post/postInterface'
import useProfileStore from '@/stores/useProfileStore'

// Posts queries
export const useCreatePost = (options?: UseMutationOpts) => {
    return useMutation<WriteResponse, ApiErrorResponse, CreatePostRequest>({
        mutationKey: [PostQueryKey.CREATE_POST],
        mutationFn: (data) => postApi.createPost(data),
        ...options,
    })
}

export const useGetPostById = (id: string, options?: UseQueryOpts<Post>) => {
    return useQuery<ReadResponse<Post>, ApiErrorResponse>({
        queryKey: postQueryKeys.postById(id),
        queryFn: () => postApi.getPostById(id),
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
        [PostQueryKey.GET_POSTS, ClientQuery],
        string | null
    >({
        queryKey: [PostQueryKey.GET_POSTS, clientQuery],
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

export const useMarkPostViewed = (options?: UseMutationOpts) => {
    return useMutation<WriteResponse, ApiErrorResponse, string>({
        mutationKey: [PostQueryKey.MARK_POST_VIEWED],
        mutationFn: (postId) => postApi.markPostViewed(postId),
        ...options,
    })
}

// Comments queries
export const useGetCommentsByPostId = (
    request: GetPostCommentsRequest,
    options?: UseInfiniteQueryOpts,
) => {
    return useInfiniteQuery<
        CursorPaginatedResponse<PostComment>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<PostComment>, string | null>,
        ReturnType<typeof postQueryKeys.commentsByPostId>,
        string | null
    >({
        queryKey: postQueryKeys.commentsByPostId(request.postId),
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            postApi.getCommentsByPostId({
                postId: request.postId,
                query: {
                    ...request.query,
                    cursor: pageParam,
                },
            }),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        ...options,
    })
}

interface CreateCommentContext {
    previousComment: InfiniteData<CursorPaginatedResponse<PostComment>>
    previousPost: ReadResponse<Post> | undefined
    tempId: string
    queryKey: ReturnType<typeof postQueryKeys.commentsByPostId>
    postQueryKey: ReturnType<typeof postQueryKeys.postById>
}

export function useCreateComment() {
    const queryClient = useQueryClient()

    return useMutation<
        WriteResponse<PostComment>,
        ApiErrorResponse,
        CreatePostCommentRequest,
        CreateCommentContext
    >({
        mutationKey: [PostQueryKey.CREATE_POST_COMMENT],
        mutationFn: (payload: CreatePostCommentRequest) => postApi.createPostComment(payload),

        onMutate: async (payload) => {
            const queryKey = postQueryKeys.commentsByPostId(payload.postId)
            const postQueryKey = postQueryKeys.postById(payload.postId)

            await queryClient.cancelQueries({ queryKey })
            await queryClient.cancelQueries({ queryKey: postQueryKey })

            const previousPost = queryClient.getQueryData<ReadResponse<Post>>(postQueryKey)
            const previousComment =
                queryClient.getQueryData<InfiniteData<CursorPaginatedResponse<PostComment>>>(
                    queryKey,
                )

            const tempId = `temp-${crypto.randomUUID()}`
            const optimisticComment: PostComment = {
                id: tempId,
                content: payload.content,
                rating: payload.rating,
                createdAt: new Date(),
                replyCount: 0,
                status: 'pending',
                author: {
                    id: useProfileStore.getState().profile!.id,
                    userName: useProfileStore.getState().profile!.userName,
                    avatarUrl: useProfileStore.getState().profile!.avatarUrl,
                },
                likeCount: 0,
            }

            queryClient.setQueryData(
                queryKey,
                (old: InfiniteData<CursorPaginatedResponse<PostComment>> | undefined) => {
                    if (!old) return old
                    return {
                        ...old,
                        pages: [
                            {
                                ...old.pages[0],
                                data: [optimisticComment, ...old.pages[0].data],
                            },
                            ...old.pages.slice(1),
                        ],
                    }
                },
            )

            // Tăng commentCount ngay trên cache Post
            queryClient.setQueryData(postQueryKey, (old: ReadResponse<Post> | undefined) => {
                if (!old) return old
                return {
                    ...old,
                    data: { ...old.data, commentCount: old.data.commentCount + 1 },
                }
            })

            return { previousComment, previousPost, tempId, queryKey, postQueryKey }
        },

        onSuccess: (response, _payload, context) => {
            queryClient.setQueryData(
                context.queryKey,
                (old: InfiniteData<CursorPaginatedResponse<PostComment>> | undefined) => {
                    if (!old) return old
                    return {
                        ...old,
                        pages: old.pages.map((page) => ({
                            ...page,
                            data: page.data.map((item) =>
                                item.id === context.tempId ? response.data : item,
                            ),
                        })),
                    }
                },
            )
        },

        onError: (_err, _payload, context) => {
            if (context?.previousComment) {
                queryClient.setQueryData(context.queryKey, context.previousComment)
            }

            if (context?.previousPost) {
                queryClient.setQueryData(context.postQueryKey, context.previousPost)
            }
        },
    })
}
