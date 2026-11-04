import { formatQueryKey } from '@/lib/utils'

export enum PostQueryKey {
    CREATE_POST = 'CREATE_POST',
    GET_POST_BY_ID = 'GET_POST_BY_ID',
    GET_COMMENTS_BY_POST_ID = 'GET_COMMENTS_BY_POST_ID',
    GET_REPLIES_BY_PARENT_COMMENT_ID = 'GET_REPLIES_BY_PARENT_COMMENT_ID',
    CREATE_POST_COMMENT = 'CREATE_POST_COMMENT',
    GET_POSTS = 'GET_POSTS',
    REACT_TO_POST = 'REACT_TO_POST',
    REACT_TO_COMMENT = 'REACT_TO_COMMENT',
    BOOKMARK_POST = 'BOOKMARK_POST',
    MARK_POST_VIEWED = 'MARK_POST_VIEWED',
}

// postQueryKeys.ts
export const postQueryKeys = {
    getPosts: (query?: string) => formatQueryKey([PostQueryKey.GET_POSTS, query]),
    commentsByPostId: (postId: string, query?: string) =>
        formatQueryKey([PostQueryKey.GET_COMMENTS_BY_POST_ID, postId, query]),
    repliesByParentCommentId: (parentCommentId: string, query?: string) =>
        formatQueryKey([PostQueryKey.GET_REPLIES_BY_PARENT_COMMENT_ID, parentCommentId, query]),
    postById: (id: string) => [PostQueryKey.GET_POST_BY_ID, id] as const,
    bookmarks: (query?: string) => formatQueryKey([PostQueryKey.BOOKMARK_POST, query]),
}
