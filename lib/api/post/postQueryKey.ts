export enum PostQueryKey {
    CREATE_POST,
    GET_POST_BY_ID,
    GET_COMMENTS_BY_POST_ID,
    CREATE_POST_COMMENT,
    GET_POSTS,
    REACT_TO_POST,
    BOOKMARK_POST,
    MARK_POST_VIEWED,
}

// postQueryKeys.ts
export const postQueryKeys = {
    commentsByPostId: (postId: string) => [PostQueryKey.GET_COMMENTS_BY_POST_ID, postId] as const,
    postById: (id: string) => [PostQueryKey.GET_POST_BY_ID, id] as const,
}
