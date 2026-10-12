'use client'
import EmptyData from '@/components/EmptyData'
import NewsFeed from '@/features/news-feed/pages/NewsFeed'
import useClientQuery from '@/hooks/useClientQuery'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import { useParams } from 'next/navigation'

export default function ConnoisseurLayout({ children }: { children: React.ReactNode }) {
    const { userId } = useParams()
    const { data: profile } = useGetProfile({ userId: userId as string })
    const { clientQuery } = useClientQuery({
        query: { authorId: profile?.data?.id },
    })

    if (!profile?.data) {
        return <EmptyData description="Người dùng không tồn tại" />
    }

    return (
        <>
            <NewsFeed queryOptions={clientQuery} /> {children}
        </>
    )
}
