export enum PostQueryKey {
    CREATE_POST,
    GET_POST_BY_ID,
    GET_COMMENTS_BY_POST_ID,
    GET_REPLIES_BY_PARENT_COMMENT_ID,
    CREATE_POST_COMMENT,
    GET_POSTS,
    REACT_TO_POST,
    REACT_TO_COMMENT,
    BOOKMARK_POST,
    MARK_POST_VIEWED,
}

// postQueryKeys.ts
export const postQueryKeys = {
    commentsByPostId: (postId: string, query?: string) =>
        [PostQueryKey.GET_COMMENTS_BY_POST_ID, postId, query ?? ''] as const,
    repliesByParentCommentId: (parentCommentId: string, query?: string) =>
        [PostQueryKey.GET_REPLIES_BY_PARENT_COMMENT_ID, parentCommentId, query ?? ''] as const,
    postById: (id: string) => [PostQueryKey.GET_POST_BY_ID, id] as const,
}
