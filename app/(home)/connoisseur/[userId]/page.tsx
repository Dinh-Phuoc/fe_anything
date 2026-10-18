'use client'

import { use, useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FaRegUser } from 'react-icons/fa'
import { VirtualPostList } from '@/features/post/VirtualPostList'
import { useGetUserProfile, useFollowUser, useUnfollowUser } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { toast } from '@/components/ui/toast'
import { FollowersDialog } from './FollowersDialog'
import { FollowingDialog } from './FollowingDialog'
import useClientQuery, { defaultQuery } from '@/hooks/useClientQuery'
import NewsFeed from '@/features/news-feed/pages/NewsFeed'
import { useGetBookmarks } from '@/lib/api/post/postQuery'
import EmptyData from '@/components/EmptyData'
import { useRouter, useSearchParams } from 'next/navigation'

interface UserProfilePageProps {
    params: Promise<{ userId: string }>
}

export default function UserProfilePage({ params }: UserProfilePageProps) {
    const { userId } = use(params)
    const { clientQuery } = useClientQuery({
        query: { authorId: userId },
    })
    const searchParams = useSearchParams()
    const router = useRouter()
    const currentUser = useProfileStore((state) => state.profile)
    const isOwnProfile = currentUser?.id === userId
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'posts')
    const [followersDialogOpen, setFollowersDialogOpen] = useState(false)
    const [followingDialogOpen, setFollowingDialogOpen] = useState(false)

    const { data: profile, isLoading: profileLoading } = useGetUserProfile(userId)

    const {
        data: bookmarksData,
        fetchNextPage: fetchBookmarksNextPage,
        hasNextPage: hasBookmarksNextPage,
        isFetchingNextPage: isFetchingBookmarksNextPage,
    } = useGetBookmarks(defaultQuery, { enabled: !isOwnProfile || !!currentUser })

    useEffect(() => {
        setActiveTab(searchParams.get('tab') ?? 'posts')
    }, [searchParams])

    const followMutation = useFollowUser()
    const unfollowMutation = useUnfollowUser()

    const handleFollowToggle = async () => {
        if (!profile?.data) return

        try {
            if (profile.data.isFollowing) {
                await unfollowMutation.mutateAsync(userId)
                toast.add({ title: 'Đã hủy theo dõi', type: 'success' })
            } else {
                await followMutation.mutateAsync(userId)
                toast.add({ title: 'Đã theo dõi', type: 'success' })
            }
        } catch {
            toast.add({ title: 'Có lỗi xảy ra', type: 'error' })
        }
    }

    if (profileLoading) {
        return (
            <div className="flex flex-col items-center gap-6 p-6">
                <Avatar className="size-24">
                    <AvatarImage src="" />
                    <AvatarFallback>
                        <FaRegUser className="size-10" />
                    </AvatarFallback>
                </Avatar>
                <div className="space-y-2 w-full max-w-md">
                    <div className="h-6 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-48 bg-muted animate-pulse rounded" />
                </div>
            </div>
        )
    }

    if (!profile?.data) {
        return <EmptyData description="Người dùng không tồn tại" />
    }

    const user = profile.data

    const handleTabChange = (tab: string) => {
        setActiveTab(tab)
        const newParams = new URLSearchParams(searchParams)
        newParams.set('tab', tab)
        router.push(`/connoisseur/${userId}?${newParams.toString()}`)
    }

    return (
        <div className="flex flex-col gap-3 h-full">
            {/* Profile Header */}
            <div className="flex flex-col items-center gap-4 text-center bg-white rounded-lg border p-4">
                <Avatar className="size-24">
                    <AvatarImage src={user.avatarUrl} alt={user.userName} />
                    <AvatarFallback>
                        <FaRegUser className="size-10" />
                    </AvatarFallback>
                </Avatar>

                <div className="flex flex-col items-center gap-1">
                    <h1 className="text-xl font-bold">{user.userName}</h1>
                </div>

                {/* Stats */}
                <div className="flex gap-6">
                    <button
                        onClick={() => setFollowersDialogOpen(true)}
                        className="flex flex-col items-center hover:underline"
                    >
                        <span className="font-bold">{user.followersCount}</span>
                        <span className="text-xs text-muted-foreground">Người theo dõi</span>
                    </button>
                    <button
                        onClick={() => setFollowingDialogOpen(true)}
                        className="flex flex-col items-center hover:underline"
                    >
                        <span className="font-bold">{user.followingCount}</span>
                        <span className="text-xs text-muted-foreground">Đang theo dõi</span>
                    </button>
                    <div className="flex flex-col items-center">
                        <span className="font-bold">{user.postsCount}</span>
                        <span className="text-xs text-muted-foreground">Bài viết</span>
                    </div>
                </div>

                {/* Follow Button */}
                {currentUser && !isOwnProfile && (
                    <Button
                        onClick={handleFollowToggle}
                        variant={user.isFollowing ? 'outline' : 'default'}
                        className="w-full max-w-xs"
                        disabled={followMutation.isPending || unfollowMutation.isPending}
                    >
                        {user.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                    </Button>
                )}
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} className="w-full h-15">
                <div className="bg-white p-3 rounded-lg border">
                    <TabsList className="!bg-gray-100 !p-0 w-full !h-10 rounded-lg border">
                        <TabsTrigger
                            value="posts"
                            onClick={() => handleTabChange('posts')}
                            className="flex-1 h-9"
                        >
                            Bài viết
                        </TabsTrigger>
                        {isOwnProfile && (
                            <TabsTrigger
                                value="bookmarks"
                                onClick={() => handleTabChange('bookmarks')}
                                className="flex-1 h-9"
                            >
                                Đã lưu
                            </TabsTrigger>
                        )}
                    </TabsList>
                </div>

                <TabsContent value="posts">
                    <NewsFeed queryOptions={clientQuery} onlyList />
                </TabsContent>

                {isOwnProfile && (
                    <TabsContent value="bookmarks">
                        {bookmarksData?.pages[0]?.data.length === 0 ? (
                            <div className="text-center text-muted-foreground py-8">
                                Chưa có bài viết đã lưu
                            </div>
                        ) : (
                            <VirtualPostList
                                posts={bookmarksData?.pages.flatMap((page) => page.data) ?? []}
                                hasNextPage={hasBookmarksNextPage ?? false}
                                isFetchingNextPage={isFetchingBookmarksNextPage}
                                fetchNextPage={fetchBookmarksNextPage}
                            />
                        )}
                    </TabsContent>
                )}
            </Tabs>

            {/* Dialogs */}
            <FollowersDialog
                userId={userId}
                open={followersDialogOpen}
                onOpenChange={setFollowersDialogOpen}
            />
            <FollowingDialog
                userId={userId}
                open={followingDialogOpen}
                onOpenChange={setFollowingDialogOpen}
            />
        </div>
    )
}
