'use client'

import { useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FaRegUser } from 'react-icons/fa'
import { VirtualPostList } from '@/features/post/VirtualPostList'
import { useGetUserProfile, useFollowUser, useUnfollowUser } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { toast } from '@/components/ui/toast'
import { FollowersDialog } from '@/features/profile/FollowersDialog'
import { FollowingDialog } from '@/features/profile/FollowingDialog'
import { EditProfileDialog } from '@/features/profile/EditProfileDialog'
import { LogoutConfirmDialog } from '@/features/profile/LogoutConfirmDialog'
import useClientQuery, { defaultQuery } from '@/hooks/useClientQuery'
import NewsFeed from '@/features/news-feed/pages/NewsFeed'
import { useGetBookmarks } from '@/lib/api/post/postQuery'
import EmptyData from '@/components/EmptyData'
import ProfileSkeleton from '@/components/ProfileSkeleton'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useMediaQuery } from 'react-responsive'
import { UserProfile } from '@/lib/api/users/usersInterface'
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { IoSettingsOutline } from 'react-icons/io5'

export const myPostQuery = (userId: string) => {
    return { authorId: userId }
}

export default function Profile() {
    const { userId } = useParams<{ userId: string }>()
    const { onLogout } = useAuth()
    const query = myPostQuery(userId)
    const { clientQuery } = useClientQuery({ query })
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
    const [fetchUserProfile, setFetchUserProfile] = useState<UserProfile | null>(null)

    const {
        data: bookmarksData,
        fetchNextPage: fetchBookmarksNextPage,
        hasNextPage: hasBookmarksNextPage,
        isFetchingNextPage: isFetchingBookmarksNextPage,
    } = useGetBookmarks(defaultQuery, { enabled: !isOwnProfile || !!currentUser })

    useEffect(() => {
        setActiveTab(searchParams.get('tab') ?? 'posts')
    }, [searchParams])

    useEffect(() => {
        if (!profile?.data) return
        setFetchUserProfile(profile?.data ?? null)
    }, [profile])

    const followMutation = useFollowUser()
    const unfollowMutation = useUnfollowUser()

    const handleFollowToggle = async () => {
        if (!profile?.data) return

        try {
            if (fetchUserProfile?.isFollowing) {
                setFetchUserProfile((prev) => ({ ...prev, isFollowing: false }))
                await unfollowMutation.mutateAsync(userId)
            } else {
                setFetchUserProfile((prev) => ({ ...prev, isFollowing: true }))
                await followMutation.mutateAsync(userId)
            }
        } catch {
            setFetchUserProfile((prev) => ({ ...prev, isFollowing: !profile?.data?.isFollowing }))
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

    const enableQuery = !!clientQuery.query && clientQuery.query !== ''

    return (
        <div className="flex flex-col gap-2 h-full">
            {/* Profile Header */}
            {!profileLoading ? (
                <div className="relative flex flex-col items-center gap-2 text-center bg-white border p-4">
                    <div className="flex items-center justify-between w-full">
                        <div className="w-8" />
                        <div className="text-lg font-bold flex justify-center items-center w-full">
                            {fetchUserProfile?.userName}
                        </div>
                        {isMobile && isOwnProfile && (
                            <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <IoSettingsOutline className="size-6" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-40">
                                    <DropdownMenuItem
                                        onClick={() => setEditProfileDialogOpen(true)}
                                    >
                                        Chỉnh sửa hồ sơ{' '}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() => setLogoutDialogOpen(true)}
                                    >
                                        Đăng xuất
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="relative">
                            <Avatar className="size-16">
                                <AvatarImage
                                    src={fetchUserProfile?.avatarUrl}
                                    alt={fetchUserProfile?.userName}
                                />
                                <AvatarFallback>
                                    <FaRegUser className="size-10" />
                                </AvatarFallback>
                            </Avatar>
                        </div>

                        {/* Stats */}
                        <div className="flex flex-col items-start gap-4">
                            <div className="flex gap-6">
                                <button
                                    onClick={() => setFollowersDialogOpen(true)}
                                    className="flex flex-col items-center hover:underline"
                                >
                                    <span className="font-bold text-md">
                                        {fetchUserProfile?.followersCount}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        Người theo dõi
                                    </span>
                                </button>
                                <button
                                    onClick={() => setFollowingDialogOpen(true)}
                                    className="flex flex-col items-center hover:underline"
                                >
                                    <span className="font-bold">
                                        {fetchUserProfile?.followingCount}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        Đang theo dõi
                                    </span>
                                </button>
                                <div className="flex flex-col items-center">
                                    <span className="font-bold">
                                        {fetchUserProfile?.postsCount}
                                    </span>
                                    <span className="text-xs text-muted-foreground">Bài viết</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Follow Button */}
                    {!!currentUser && !isOwnProfile ? (
                        <Button
                            onClick={handleFollowToggle}
                            variant={fetchUserProfile?.isFollowing ? 'outline' : 'default'}
                            className="w-full max-w-xs mt-2"
                            disabled={followMutation.isPending || unfollowMutation.isPending}
                        >
                            {fetchUserProfile?.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                        </Button>
                    ) : (
                        <Button
                            onClick={() => setEditProfileDialogOpen(true)}
                            variant={'outline'}
                            className="w-full max-w-xs mt-2"
                        >
                            Chỉnh sửa hồ sơ
                        </Button>
                    )}
                </div>
            ) : (
                <ProfileSkeleton showFollowButton={!!currentUser && !isOwnProfile} />
            )}

            {/* Tabs */}
            <Tabs value={activeTab} className="w-full h-15">
                {isOwnProfile && (
                    <div className="bg-white p-3 border">
                        <TabsList className="!bg-gray-100 !p-0 w-full !h-10 rounded-lg border">
                            <TabsTrigger
                                value="posts"
                                onClick={() => handleTabChange('posts')}
                                className="flex-1 h-9 cursor-pointer"
                            >
                                Bài viết
                            </TabsTrigger>

                            <TabsTrigger
                                value="bookmarks"
                                onClick={() => handleTabChange('bookmarks')}
                                className="flex-1 h-9 cursor-pointer"
                            >
                                Đã lưu
                            </TabsTrigger>
                        </TabsList>
                    </div>
                )}

                <div className="pb-18">
                    <TabsContent value="posts" className="rounded-0">
                        <NewsFeed
                            queryOptions={clientQuery}
                            enableQuery={enableQuery}
                            onlyList
                            emptyCustom={
                                isOwnProfile ? (
                                    <EmptyData
                                        className="pt-0 pb-8 rounded-none"
                                        description={
                                            <div className="flex flex-col items-center gap-4 -mt-4">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-md font-semibold text-black">
                                                        Tạo bài đánh giá đầu tiên
                                                    </span>
                                                    <span className="text-sm text-muted-foreground">
                                                        Thể hiện những suy nghĩ, quan điểm của bạn
                                                        về những thứ xung quanh
                                                    </span>
                                                </div>

                                                <Button
                                                    size="lg"
                                                    onClick={() => router.push('/create')}
                                                >
                                                    Tạo bài đánh giá
                                                </Button>
                                            </div>
                                        }
                                    />
                                ) : null
                            }
                        />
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
                </div>
            </Tabs>

            {/* Dialogs */}
            {followersDialogOpen && (
                <FollowersDialog
                    userId={userId}
                    open={followersDialogOpen}
                    onOpenChange={setFollowersDialogOpen}
                />
            )}

            {followingDialogOpen && (
                <FollowingDialog
                    userId={userId}
                    open={followingDialogOpen}
                    onOpenChange={setFollowingDialogOpen}
                />
            )}

            {isOwnProfile && (
                <EditProfileDialog
                    userId={userId}
                    open={editProfileDialogOpen}
                    onOpenChange={setEditProfileDialogOpen}
                    currentUserName={fetchUserProfile?.userName}
                    currentAvatarUrl={fetchUserProfile?.avatarUrl}
                />
            )}

            {logoutDialogOpen && (
                <LogoutConfirmDialog
                    open={logoutDialogOpen}
                    onOpenChange={setLogoutDialogOpen}
                    onConfirm={onLogout}
                />
            )}
        </div>
    )
}
