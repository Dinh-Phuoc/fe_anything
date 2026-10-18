'use client'

import { ReviewComposer } from '@/features/post/components/ReviewComposer'
import { VirtualPostList } from '@/features/post/VirtualPostList'
import useClientQuery, { ClientQueryProps } from '@/hooks/useClientQuery'
import { useGetPostsInfinite } from '@/lib/api/post/postQuery'
import PostSkeleton from '@/components/PostSkeleton'
import EmptyData from '@/components/EmptyData'

interface MainContentProps {
    queryOptions?: ClientQueryProps
    onlyList?: boolean
}
export default function NewsFeed({ queryOptions = {}, onlyList = false }: MainContentProps) {
    const { clientQuery } = useClientQuery(queryOptions)
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
        useGetPostsInfinite(clientQuery)

    const posts = data?.pages.flatMap((page) => page.data) ?? []

    if (isLoading) {
        return (
            <main className="space-y-5 w-full">
                {Array.from({ length: 10 }).map((_, index) => (
                    <PostSkeleton key={index} />
                ))}
            </main>
        )
    }

    return (
        <main className="space-y-5 w-full">
            {!onlyList && <ReviewComposer />}

            {posts.length === 0 ? (
                <EmptyData description="Không có bài viết" />
            ) : (
                <VirtualPostList
                    posts={posts}
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage}
                    fetchNextPage={fetchNextPage}
                />
            )}
        </main>
    )
}
