'use client'

import { ReviewComposer } from '@/features/post/components/ReviewComposer'
import { VirtualPostList } from '@/features/post/VirtualPostList'
import useClientQuery, { ClientQueryProps } from '@/hooks/useClientQuery'
import { useGetPostsInfinite } from '@/lib/api/post/postQuery'
import PostSkeleton from '@/components/PostSkeleton'
import EmptyData from '@/components/EmptyData'
import { Skeleton } from '@/components/ui/skeleton'

interface MainContentProps {
    queryOptions?: ClientQueryProps
    onlyList?: boolean
    emptyCustom?: React.ReactNode
    enableQuery?: boolean
}
export default function NewsFeed({
    queryOptions = {},
    onlyList = false,
    emptyCustom,
    enableQuery = true,
}: MainContentProps) {
    const { clientQuery } = useClientQuery(queryOptions)
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useGetPostsInfinite(
        clientQuery,
        { enabled: enableQuery },
    )

    const posts = data?.pages.flatMap((page) => page.data) ?? []

    if (isLoading) {
        return (
            <main className="w-full">
                <div className="sm:border-sand mb-2 max-md:mt-2 sm:rounded-2xl sm:border bg-card p-3">
                    <div className="flex gap-3 items-center h-11 bg-white w-full">
                        <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
                </div>
                <PostSkeleton quantity={5} classNames="max-md:rounded-none" />
            </main>
        )
    }

    return (
        <main className="w-full">
            {!onlyList && <ReviewComposer />}

            {posts.length === 0 ? (
                emptyCustom || <EmptyData description="Không có bài viết" />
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
