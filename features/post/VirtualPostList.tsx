'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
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
    const listRef = useRef<HTMLDivElement>(null)
    const listOffsetRef = useRef(0)

    useLayoutEffect(() => {
        listOffsetRef.current = listRef.current?.offsetTop ?? 0
    }, [])

    const virtualizer = useWindowVirtualizer({
        count: hasNextPage ? posts.length + 1 : posts.length,
        estimateSize: () => 400,
        overscan: 2,
        scrollMargin: listOffsetRef.current,
        getItemKey: (index) => {
            return posts[index]?.id ?? `loader-${index}`
        },
        measureElement: (element) => {
            return element.getBoundingClientRect().height
        },
    })

    const virtualItems = virtualizer.getVirtualItems()

    useEffect(() => {
        const lastItem = virtualItems[virtualItems.length - 1]

        if (!lastItem) {
            return
        }

        const isLoaderRow = lastItem.index >= posts.length

        if (isLoaderRow && hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
        }
    }, [virtualItems, posts.length, hasNextPage, isFetchingNextPage, fetchNextPage])

    return (
        <div ref={listRef}>
            <div
                className="relative w-full"
                style={{
                    height: `${virtualizer.getTotalSize()}px`,
                }}
            >
                {virtualItems.map((virtualItem) => {
                    const isLoaderRow = virtualItem.index >= posts.length

                    return (
                        <div
                            key={virtualItem.key}
                            data-index={virtualItem.index}
                            ref={virtualizer.measureElement}
                            className="absolute top-0 left-0 w-full"
                            style={{
                                transform: `translateY(${
                                    virtualItem.start - virtualizer.options.scrollMargin
                                }px)`,
                            }}
                        >
                            {isLoaderRow ? (
                                <div className="py-5 text-center text-sm text-muted-foreground">
                                    {isFetchingNextPage ? 'Đang tải...' : ' '}
                                </div>
                            ) : (
                                <ReviewPostCard post={posts[virtualItem.index]} />
                            )}
                        </div>
                    )
                })}
            </div>

            {!hasNextPage && posts.length > 0 && (
                <div className="py-5 text-center text-sm text-muted-foreground">
                    Bạn đã xem hết bài viết
                </div>
            )}
        </div>
    )
}
