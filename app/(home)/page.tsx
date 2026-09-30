'use client'

import { ReviewComposer } from '@/features/home/ReviewComposer'
import { VirtualPostList } from '@/features/home/VirtualPostList'
import useClientQuery from '@/hooks/useClientQuery'
import { useGetPostsInfinite } from '@/lib/api/post/postQuery'
import { Skeleton } from '@/components/ui/skeleton'

export default function Home() {
    const { clientQuery } = useClientQuery({
        pageSize: 5,
    })

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
        useGetPostsInfinite(clientQuery)

    const posts = data?.pages.flatMap((page) => page.data) ?? []

    if (isLoading) {
        return (
            <main className="space-y-5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </main>
        )
    }

    return (
        <main className="space-y-5">
            <ReviewComposer />

            {posts.length === 0 ? (
                <div>Không có bài viết</div>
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
