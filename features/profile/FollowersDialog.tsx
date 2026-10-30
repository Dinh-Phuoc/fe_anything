'use client'

import { useEffect, useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { FaRegUser } from 'react-icons/fa'
import { useGetFollowers, useFollowUser, useUnfollowUser } from '@/lib/api/users/usersQuery'
import { FollowerUser } from '@/lib/api/users/usersInterface'
import { toast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/spinner'
import useProfileStore from '@/stores/useProfileStore'
import EmptyData from '@/components/EmptyData'

interface FollowersDialogProps {
    userId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function FollowersDialog({ userId, open, onOpenChange }: FollowersDialogProps) {
    const currentUser = useProfileStore((state) => state.profile)
    const [followers, setFollowers] = useState<FollowerUser[]>([])
    const [pageLoading, setPageLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetFollowers(userId, {
        enabled: open,
    })

    const followMutation = useFollowUser()
    const unfollowMutation = useUnfollowUser()

    useEffect(() => {
        if (data) {
            const allFollowers = data.pages.flatMap((page) => page.data)
            setFollowers(allFollowers)
            setInitialLoading(false)
        }
    }, [data])

    const handleFollowToggle = async (targetUserId: string, isFollowing: boolean) => {
        try {
            if (isFollowing) {
                await unfollowMutation.mutateAsync(targetUserId)
                toast.add({ title: 'Đã hủy theo dõi', type: 'success' })
            } else {
                await followMutation.mutateAsync(targetUserId)
                toast.add({ title: 'Đã theo dõi', type: 'success' })
            }
        } catch {
            toast.add({ title: 'Có lỗi xảy ra', type: 'error' })
        }
    }

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.target as HTMLDivElement
        const nearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100

        if (nearBottom && hasNextPage && !isFetchingNextPage && !pageLoading) {
            setPageLoading(true)
            fetchNextPage().finally(() => setPageLoading(false))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md max-h-[80vh] flex flex-col">
                <h2 className="text-lg font-semibold text-center">Người theo dõi</h2>

                <div
                    className="flex-1 overflow-y-auto space-y-3 -mx-4 px-4"
                    onScroll={handleScroll}
                >
                    {initialLoading ? (
                        <div className="flex justify-center py-8">
                            <Spinner />
                        </div>
                    ) : followers.length === 0 ? (
                        <EmptyData description="Chưa có người theo dõi" />
                    ) : (
                        followers.map((follower) => (
                            <div
                                key={follower.id}
                                className="flex items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarImage
                                            src={follower.avatarUrl}
                                            alt={follower.userName}
                                        />
                                        <AvatarFallback>
                                            <FaRegUser className="size-5" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{follower.userName}</p>
                                    </div>
                                </div>

                                {currentUser && currentUser.id !== follower.id && (
                                    <Button
                                        size="sm"
                                        variant={follower.isFollowing ? 'outline' : 'default'}
                                        onClick={() =>
                                            handleFollowToggle(follower.id, follower.isFollowing)
                                        }
                                        disabled={
                                            followMutation.isPending || unfollowMutation.isPending
                                        }
                                        className="shrink-0"
                                    >
                                        {follower.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                                    </Button>
                                )}
                            </div>
                        ))
                    )}

                    {isFetchingNextPage && (
                        <div className="flex justify-center py-4">
                            <Spinner />
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
