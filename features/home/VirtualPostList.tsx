'use client'

import { useEffect, useRef } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { ReviewPostCard } from './ReviewPostCard'
import { Post } from '@/features/create-post/postInterface'

interface VirtualPostListProps {
    posts: Post[]
    hasNextPage: boolean
    isFetchingNextPage: boolean
    fetchNextPage: () => void
}

export function VirtualPostList({
    posts,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
}: VirtualPostListProps) {
    const parentRef = useRef<HTMLDivElement>(null)

    const rowVirtualizer = useWindowVirtualizer({
        count: posts.length,

        estimateSize: () => 400,

        overscan: 5,

        getItemKey: (index) => posts[index]?.id ?? index,

        measureElement: (element) => {
            return element.getBoundingClientRect().height
        },
    })

    const virtualItems = rowVirtualizer.getVirtualItems()

    useEffect(() => {
        const lastItem = virtualItems[virtualItems.length - 1]

        if (!lastItem) {
            return
        }

        if (lastItem.index >= posts.length - 3 && hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
        }
    }, [virtualItems, posts.length, hasNextPage, isFetchingNextPage, fetchNextPage])

    return (
        <div ref={parentRef} className="h-[calc(100vh-200px)] overflow-y-auto">
            <div
                className="relative w-full"
                style={{
                    height: `${rowVirtualizer.getTotalSize()}px`,
                }}
            >
                {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                    const post = posts[virtualItem.index]

                    return (
                        <div
                            key={virtualItem.key}
                            data-index={virtualItem.index}
                            ref={rowVirtualizer.measureElement}
                            className="absolute top-0 left-0 w-full pb-5"
                            style={{
                                transform: `translateY(${virtualItem.start}px)`,
                            }}
                        >
                            <ReviewPostCard post={post} />
                        </div>
                    )
                })}
            </div>

            {isFetchingNextPage && (
                <div className="py-4 text-center text-sm text-muted-foreground">Đang tải...</div>
            )}

            {!hasNextPage && posts.length > 0 && (
                <div className="py-4 text-center text-sm text-muted-foreground">
                    Bạn đã xem hết bài viết
                </div>
            )}
        </div>
    )
}
