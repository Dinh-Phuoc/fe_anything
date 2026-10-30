'use client'

import EmptyData from '@/components/EmptyData'
import { PostComment } from '@/features/create-post/postInterface'
import useClientQuery from '@/hooks/useClientQuery'
import { useGetCommentsByPostId } from '@/lib/api/post/postQuery'
import { memo, RefObject, useEffect } from 'react'
import { AvatarTextSkeleton } from '@/components/AvatarTextSkeleton'
import { ReplyComment } from './ReplyComment'
import { CommentItem } from './CommentItem'
import { useVirtualizer } from '@tanstack/react-virtual'

interface CommentListProps {
    postId: string
    onReplyToComment?: (comment: PostComment) => void
    scrollContainerRef: RefObject<HTMLDivElement | null>
}

function CommentList({ postId, onReplyToComment, scrollContainerRef }: CommentListProps) {
    const { clientQuery } = useClientQuery({ pageSize: 50 })

    const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
        useGetCommentsByPostId({ postId, clientQuery }, { enabled: !!postId && !!clientQuery })

    const comments = data?.pages.flatMap((page) => page.data) ?? []

    // Chỉ virtualize các comment đã tải và một hàng loader.
    const count = comments.length + (hasNextPage ? 1 : 0)

    const virtualizer = useVirtualizer({
        count,
        getScrollElement: () => scrollContainerRef.current,
        estimateSize: (index) => (index >= comments.length ? 60 : 200),
        overscan: 3,
        getItemKey: (index) => comments[index]?.id ?? `comment-loader-${index}`,
    })

    const virtualItems = virtualizer.getVirtualItems()

    useEffect(() => {
        const lastItem = virtualItems[virtualItems.length - 1]

        if (lastItem && lastItem.index >= comments.length && hasNextPage && !isFetchingNextPage) {
            void fetchNextPage()
        }
    }, [virtualItems, comments.length, hasNextPage, isFetchingNextPage, fetchNextPage])

    const handleReplyClick = (comment: PostComment) => {
        onReplyToComment?.(comment)
    }

    if (isLoading) {
        return <AvatarTextSkeleton length={5} rootClassName="p-3" />
    }

    if (comments.length === 0) {
        return <EmptyData description="Bài viết chưa có đánh giá" className="pt-0" />
    }

    return (
        <div className="relative w-full px-3">
            <div
                className="relative w-full pb-35"
                style={{ height: `${virtualizer.getTotalSize()}px` }}
            >
                {virtualItems.map((virtualItem) => {
                    const isLoaderRow = virtualItem.index >= comments.length
                    const comment = comments[virtualItem.index]

                    return (
                        <div
                            key={virtualItem.key}
                            data-index={virtualItem.index}
                            ref={virtualizer.measureElement}
                            className="absolute top-0 left-0 w-full"
                            style={{
                                transform: `translateY(${virtualItem.start}px)`,
                            }}
                        >
                            {isLoaderRow ? (
                                <div className="py-5 text-center text-sm text-muted-foreground">
                                    {isFetchingNextPage && <AvatarTextSkeleton />}
                                </div>
                            ) : (
                                <div className="flex w-full flex-col pb-4 gap-2">
                                    <CommentItem
                                        comment={comment}
                                        onReplyToComment={handleReplyClick}
                                        postId={postId}
                                    />
                                    <ReplyComment
                                        comment={comment}
                                        onReplyToComment={handleReplyClick}
                                    />
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default memo(CommentList)
