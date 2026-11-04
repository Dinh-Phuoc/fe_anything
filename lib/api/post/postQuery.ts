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
    GetRepliesByParentCommentIdRequest,
    ReactToPostRequest,
} from './postInterface'
import { ClientQuery } from '@/hooks/useClientQuery'
import { Post, PostComment } from '@/features/create-post/postInterface'
import useProfileStore from '@/stores/useProfileStore'
import queryString from 'query-string'
import { FileWithPreview } from '@/hooks/use-file-upload'
import { useUploadMultiple } from '../uploads/uploadQuery'

interface CreatePostContext {
    previousPost: ReadResponse<Post> | undefined
    tempId: string
    postQueryKey: string[]
}

export interface CreatePostPayload extends Omit<CreatePostRequest, 'images'> {
    selectedFiles?: FileWithPreview[]
}

// Posts queries
export const useCreatePost = (options?: UseMutationOpts) => {
    const queryClient = useQueryClient()
    const uploadMultiple = useUploadMultiple()
    return useMutation<WriteResponse<Post>, ApiErrorResponse, CreatePostPayload, CreatePostContext>(
        {
            mutationKey: [PostQueryKey.CREATE_POST],
            mutationFn: async ({ selectedFiles, ...postData }) => {
                // 1. Upload files
                const files = selectedFiles
                    .map((item) => item.file)
                    .filter((file): file is File => file instanceof File)

                const images =
                    files.length > 0 ? (await uploadMultiple.mutateAsync(files)).data : []

                // 2. Create post sau khi upload thành công
                return postApi.createPost({
                    ...postData,
                    images: images?.length ? images : undefined,
                })
            },
            onMutate: async (payload) => {
                // Lấy query key của post
                const postQueryKey = [PostQueryKey.GET_POSTS]

                await queryClient.cancelQueries({ queryKey: postQueryKey })

                const previousPost = queryClient.getQueryData<ReadResponse<Post>>(postQueryKey)

                const tempId = `temp-${crypto.randomUUID()}`
                const optimisticPost: Post = {
                    id: tempId,
                    content: payload.content,
                    rating: payload.rating,
                    createdAt: new Date(),
                    status: 'pending',
                    author: {
                        id: useProfileStore.getState().profile!.id,
                        userName: useProfileStore.getState().profile!.userName,
                        avatarUrl: useProfileStore.getState().profile!.avatarUrl,
                    },
                    likeCount: 0,
                    dislikeCount: 0,
                    commentCount: 0,
                    myReaction: null,
                    isBookmarked: false,
                    links: [],
                    images: [],
                }

                queryClient.setQueriesData(
                    { queryKey: postQueryKey },
                    (
                        old: InfiniteData<CursorPaginatedResponse<Post>, string | null> | undefined,
                    ) => {
                        if (!old || old.pages.length === 0) return old

                        return {
                            ...old,
                            pages: [
                                {
                                    ...old.pages[0],
                                    data: [optimisticPost, ...old.pages[0].data],
                                },
                                ...old.pages.slice(1),
                            ],
                        }
                    },
                )

                return {
                    previousPost,
                    tempId,
                    postQueryKey,
                }
            },

            onSuccess: (response, _payload, context) => {
                const queryKey = context.postQueryKey

                queryClient.setQueriesData(
                    { queryKey },
                    (old: InfiniteData<CursorPaginatedResponse<Post>> | undefined) => {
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
                if (context?.previousPost) {
                    queryClient.setQueryData(context.postQueryKey, context.previousPost)
                }
            },
            ...options,
        },
    )
}

export const useGetPostById = (id: string, options?: UseQueryOpts<Post>) => {
    return useQuery<ReadResponse<Post>, ApiErrorResponse>({
        queryKey: postQueryKeys.postById(id),
        queryFn: () => postApi.getPostById(id),
        staleTime: 5 * 60 * 1000,
        ...options,
    })
}

interface UseInfiniteQueryOpts {
    enabled?: boolean
}

export const useGetPostsInfinite = (clientQuery: ClientQuery, options?: UseInfiniteQueryOpts) => {
    const queryStr = queryString.stringify(clientQuery)

    return useInfiniteQuery<
        CursorPaginatedResponse<Post>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<Post>, string | null>,
        ReturnType<typeof postQueryKeys.getPosts>,
        string | null
    >({
        queryKey: postQueryKeys.getPosts(queryStr),
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            postApi.getPosts({
                ...clientQuery,
                cursor: pageParam,
            }),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        staleTime: Infinity,
        enabled: Object.keys(clientQuery).length > 0,
        ...options,
    })
}

export const useGetBookmarks = (clientQuery: ClientQuery, options?: { enabled?: boolean }) => {
    const queryParse = queryString.stringify(clientQuery)
    const queryKey = postQueryKeys.bookmarks(queryParse)
    return useInfiniteQuery<
        CursorPaginatedResponse<Post>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<Post>, string | null>,
        typeof queryKey,
        string | null
    >({
        queryKey: queryKey,
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            postApi.getBookmarks({
                ...clientQuery,
                cursor: pageParam,
            }),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        enabled: options?.enabled ?? true,
        staleTime: 5 * 60 * 1000,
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

export const useReactToComment = (options?: UseMutationOpts) => {
    return useMutation<
        WriteResponse,
        ApiErrorResponse,
        { commentId: string; reactionType: number }
    >({
        mutationKey: [PostQueryKey.REACT_TO_COMMENT],
        mutationFn: (data) => postApi.reactToComment(data),
        ...options,
    })
}

// Comments queries
export const useGetCommentsByPostId = (
    request: GetPostCommentsRequest,
    options?: UseInfiniteQueryOpts,
) => {
    const parserQuery = queryString.stringify(request.clientQuery || {})
    const queryKey = postQueryKeys.commentsByPostId(request.postId, parserQuery)

    return useInfiniteQuery<
        CursorPaginatedResponse<PostComment>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<PostComment>, string | null>,
        ReturnType<typeof postQueryKeys.commentsByPostId>,
        string | null
    >({
        queryKey: queryKey,
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            postApi.getCommentsByPostId({
                postId: request.postId,
                clientQuery: {
                    ...request.clientQuery,
                    cursor: pageParam,
                },
            } as GetPostCommentsRequest),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        staleTime: 5 * 60 * 1000,
        ...options,
    })
}

export const useGetRepliesByParentCommentId = (
    request: GetRepliesByParentCommentIdRequest,
    options?: UseInfiniteQueryOpts,
) => {
    const parserQuery =
        typeof request.clientQuery.query === 'object'
            ? queryString.stringify(request.clientQuery?.query || {})
            : request.clientQuery?.query

    const queryKey = postQueryKeys.repliesByParentCommentId(request.parentCommentId, parserQuery)

    return useInfiniteQuery<
        CursorPaginatedResponse<PostComment>,
        ApiErrorResponse,
        InfiniteData<CursorPaginatedResponse<PostComment>, string | null>,
        ReturnType<typeof postQueryKeys.repliesByParentCommentId>,
        string | null
    >({
        queryKey: queryKey,
        initialPageParam: null,
        queryFn: ({ pageParam }) =>
            postApi.getRepliesByParentCommentId({
                parentCommentId: request.parentCommentId,
                clientQuery: {
                    ...request.clientQuery,
                    cursor: pageParam,
                },
            }),
        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,
        staleTime: 5 * 60 * 1000,
        ...options,
    })
}

interface CreateCommentContext {
    previousComment: InfiniteData<CursorPaginatedResponse<PostComment>>
    previousPost: ReadResponse<Post> | undefined
    previousPosts: InfiniteData<CursorPaginatedResponse<Post>, string | null> | undefined
    tempId: string
    queryParentCommentKey: ReturnType<typeof postQueryKeys.commentsByPostId>
    queryReplyCommentKey: ReturnType<typeof postQueryKeys.repliesByParentCommentId>
    postQueryKey: ReturnType<typeof postQueryKeys.postById>
    postsQueryKey: ReturnType<typeof postQueryKeys.getPosts>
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
            // Kiểm tra xem comment có phải là reply comment không
            const isReplyComment = !!payload.parentCommentId

            // Lấy query key tương ứng
            const queryReplyCommentKey = isReplyComment
                ? postQueryKeys.repliesByParentCommentId(payload.parentCommentId)
                : null

            const queryParentCommentKey = postQueryKeys.commentsByPostId(payload.postId)

            // Lấy query key của post
            const postQueryKey = postQueryKeys.postById(payload.postId)

            // Lấy query key của danh sách posts
            const postsQueryKey = [PostQueryKey.GET_POSTS]

            await queryClient.cancelQueries({ queryKey: postQueryKey })

            // Hủy query cancel nếu là reply comment
            if (isReplyComment) {
                await queryClient.cancelQueries({ queryKey: queryReplyCommentKey })
            }
            await queryClient.cancelQueries({ queryKey: queryParentCommentKey })
            await queryClient.cancelQueries({ queryKey: postQueryKey })
            await queryClient.cancelQueries({ queryKey: postsQueryKey })

            // Lấy query data trước khi mutate
            const previousPost = queryClient.getQueryData<ReadResponse<Post>>(postQueryKey)
            const previousPosts =
                queryClient.getQueryData<
                    InfiniteData<CursorPaginatedResponse<Post>, string | null>
                >(postsQueryKey)

            const previousComment =
                queryClient.getQueryData<InfiniteData<CursorPaginatedResponse<PostComment>>>(
                    queryParentCommentKey,
                )

            const tempId = `temp-${crypto.randomUUID()}`
            const optimisticComment: PostComment = {
                id: tempId,
                content: payload.content,
                rating: payload.rating,
                createdAt: new Date(),
                replyCount: 0,
                postId: payload.postId,
                status: 'pending',
                author: {
                    id: useProfileStore.getState().profile!.id,
                    userName: useProfileStore.getState().profile!.userName,
                    avatarUrl: useProfileStore.getState().profile!.avatarUrl,
                },
                likeCount: 0,
                dislikeCount: 0,
                ...(isReplyComment ? { parentCommentId: payload.parentCommentId } : {}),
            }

            if (isReplyComment) {
                // 1. Thêm reply vào cache danh sách replies
                queryClient.setQueriesData<
                    InfiniteData<CursorPaginatedResponse<PostComment>, string | null>
                >({ queryKey: queryReplyCommentKey }, (old) => {
                    if (!old || old.pages.length === 0) return old

                    const lastPageIndex = old.pages.length - 1

                    return {
                        ...old,
                        pages: [
                            ...old.pages.slice(0, lastPageIndex),
                            {
                                ...old.pages[lastPageIndex],
                                data: [...old.pages[lastPageIndex].data, optimisticComment],
                            },
                        ],
                    }
                })

                // 2. Tăng replyCount của comment cha trong cache danh sách comments
                queryClient.setQueriesData<
                    InfiniteData<CursorPaginatedResponse<PostComment>, string | null>
                >({ queryKey: queryParentCommentKey }, (old) => {
                    if (!old) return old

                    return {
                        ...old,
                        pages: old.pages.map((page) => ({
                            ...page,
                            data: page.data.map((comment) =>
                                comment.id === payload.parentCommentId
                                    ? {
                                          ...comment,
                                          replyCount: comment.replyCount + 1,
                                      }
                                    : comment,
                            ),
                        })),
                    }
                })
            } else {
                queryClient.setQueriesData(
                    { queryKey: queryParentCommentKey },
                    (
                        old:
                            | InfiniteData<CursorPaginatedResponse<PostComment>, string | null>
                            | undefined,
                    ) => {
                        if (!old || old.pages.length === 0) return old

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
            }

            // Tăng commentCount ngay trên cache Post
            queryClient.setQueryData(postQueryKey, (old: ReadResponse<Post> | undefined) => {
                if (!old) return old
                return {
                    ...old,
                    data: { ...old.data, commentCount: old.data.commentCount + 1 },
                }
            })

            queryClient.setQueriesData(
                { queryKey: postsQueryKey },
                (old: InfiniteData<CursorPaginatedResponse<Post>, string | null> | undefined) => {
                    if (!old) return old
                    return {
                        ...old,
                        pages: old.pages.map((page) => ({
                            ...page,
                            data: page.data.map((item) =>
                                item.id === payload.postId
                                    ? { ...item, commentCount: item.commentCount + 1 }
                                    : item,
                            ),
                        })),
                    }
                },
            )

            return {
                previousComment,
                previousPost,
                previousPosts,
                tempId,
                queryParentCommentKey,
                queryReplyCommentKey,
                postQueryKey,
                postsQueryKey,
            }
        },

        onSuccess: (response, _payload, context) => {
            const queryKey = context.queryReplyCommentKey
                ? context.queryReplyCommentKey
                : context.queryParentCommentKey

            queryClient.setQueriesData(
                { queryKey },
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
                queryClient.setQueryData(context.queryParentCommentKey, context.previousComment)
            }

            if (context?.previousPost) {
                queryClient.setQueryData(context.postQueryKey, context.previousPost)
            }

            if (context?.previousPosts) {
                queryClient.setQueryData(context.postsQueryKey, context.previousPosts)
            }
        },
    })
}
