'use client'

import { use, useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FaRegUser } from 'react-icons/fa'
import { LogOut, Pencil } from 'lucide-react'
import { VirtualPostList } from '@/features/post/VirtualPostList'
import { useGetUserProfile, useFollowUser, useUnfollowUser } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { toast } from '@/components/ui/toast'
import { FollowersDialog } from './FollowersDialog'
import { FollowingDialog } from './FollowingDialog'
import { EditProfileDialog } from './EditProfileDialog'
import { LogoutConfirmDialog } from './LogoutConfirmDialog'
import useClientQuery, { defaultQuery } from '@/hooks/useClientQuery'
import NewsFeed from '@/features/news-feed/pages/NewsFeed'
import { useGetBookmarks } from '@/lib/api/post/postQuery'
import EmptyData from '@/components/EmptyData'
import ProfileSkeleton from '@/components/ProfileSkeleton'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useMediaQuery } from 'react-responsive'

interface UserProfilePageProps {
    params: Promise<{ userId: string }>
}

export default function UserProfilePage({ params }: UserProfilePageProps) {
    const { userId } = use(params)
    const { onLogout } = useAuth()
    const { clientQuery } = useClientQuery({
        query: { authorId: userId },
    })
    const isMobile = useMediaQuery({ maxWidth: 768 })
    const searchParams = useSearchParams()
    const router = useRouter()
    const currentUser = useProfileStore((state) => state.profile)
    const isOwnProfile = currentUser?.id === userId
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'posts')
    const [followersDialogOpen, setFollowersDialogOpen] = useState(false)
    const [followingDialogOpen, setFollowingDialogOpen] = useState(false)
    const [editProfileDialogOpen, setEditProfileDialogOpen] = useState(false)
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

    const { data: profile, isLoading: profileLoading } = useGetUserProfile(userId)
    const fetchUserProfile = profile?.data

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

    if (!profileLoading && !profile?.data) {
        return <EmptyData description="Người dùng không tồn tại" />
    }

    const handleTabChange = (tab: string) => {
        setActiveTab(tab)
        const newParams = new URLSearchParams(searchParams)
        newParams.set('tab', tab)
        router.push(`/connoisseur/${userId}?${newParams.toString()}`)
    }

    return (
        <div className="flex flex-col gap-3 h-full">
            {/* Profile Header */}
            {!profileLoading ? (
                <div className="relative flex flex-col items-center gap-4 text-center bg-white rounded-lg border p-4">
                    <div className="relative">
                        <Avatar className="size-24">
                            <AvatarImage
                                src={fetchUserProfile?.avatarUrl}
                                alt={fetchUserProfile?.userName}
                            />
                            <AvatarFallback>
                                <FaRegUser className="size-10" />
                            </AvatarFallback>
                        </Avatar>

                        {isOwnProfile && (
                            <Button
                                size="icon-sm"
                                variant="secondary"
                                onClick={() => setEditProfileDialogOpen(true)}
                                aria-label="Cập nhật thông tin tài khoản"
                                className="absolute -bottom-1 -right-1 rounded-full"
                            >
                                <Pencil />
                            </Button>
                        )}
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <h1 className="text-xl font-bold">{fetchUserProfile?.userName}</h1>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-6">
                        <button
                            onClick={() => setFollowersDialogOpen(true)}
                            className="flex flex-col items-center hover:underline"
                        >
                            <span className="font-bold">{fetchUserProfile?.followersCount}</span>
                            <span className="text-xs text-muted-foreground">Người theo dõi</span>
                        </button>
                        <button
                            onClick={() => setFollowingDialogOpen(true)}
                            className="flex flex-col items-center hover:underline"
                        >
                            <span className="font-bold">{fetchUserProfile?.followingCount}</span>
                            <span className="text-xs text-muted-foreground">Đang theo dõi</span>
                        </button>
                        <div className="flex flex-col items-center">
                            <span className="font-bold">{fetchUserProfile?.postsCount}</span>
                            <span className="text-xs text-muted-foreground">Bài viết</span>
                        </div>
                    </div>

                    {/* Follow Button */}
                    {currentUser && !isOwnProfile && (
                        <Button
                            onClick={handleFollowToggle}
                            variant={fetchUserProfile?.isFollowing ? 'outline' : 'default'}
                            className="w-full max-w-xs"
                            disabled={followMutation.isPending || unfollowMutation.isPending}
                        >
                            {fetchUserProfile?.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                        </Button>
                    )}

                    {isMobile && (
                        <Button
                            variant="destructive"
                            className="right-3 absolute top-3"
                            onClick={() => setLogoutDialogOpen(true)}
                            aria-label="Đăng xuất"
                        >
                            <LogOut className="size-4" />
                        </Button>
                    )}
                </div>
            ) : (
                <ProfileSkeleton
                    isOwnProfile={isOwnProfile}
                    showFollowButton={!!currentUser && !isOwnProfile}
                    showLogoutButton={isMobile}
                />
            )}

            {/* Tabs */}
            <Tabs value={activeTab} className="w-full h-15">
                <div className="bg-white p-3 rounded-lg border">
                    <TabsList className="!bg-gray-100 !p-0 w-full !h-10 rounded-lg border">
                        <TabsTrigger
                            value="posts"
                            onClick={() => handleTabChange('posts')}
                            className="flex-1 h-9 cursor-pointer"
                        >
                            Bài viết
                        </TabsTrigger>
                        {isOwnProfile && (
                            <TabsTrigger
                                value="bookmarks"
                                onClick={() => handleTabChange('bookmarks')}
                                className="flex-1 h-9 cursor-pointer"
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
                            <EmptyData description="Chưa có bài viết đã lưu" />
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

            {isOwnProfile && (
                <EditProfileDialog
                    userId={userId}
                    open={editProfileDialogOpen}
                    onOpenChange={setEditProfileDialogOpen}
                    currentUserName={fetchUserProfile?.userName}
                    currentAvatarUrl={fetchUserProfile?.avatarUrl}
                />
            )}

            <LogoutConfirmDialog
                open={logoutDialogOpen}
                onOpenChange={setLogoutDialogOpen}
                onConfirm={onLogout}
            />
        </div>
    )
}
