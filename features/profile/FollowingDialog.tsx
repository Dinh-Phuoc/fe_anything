'use client'

import { useEffect, useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { FaRegUser } from 'react-icons/fa'
import { useGetFollowing, useFollowUser, useUnfollowUser } from '@/lib/api/users/usersQuery'
import { FollowerUser } from '@/lib/api/users/usersInterface'
import { toast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/spinner'
import useProfileStore from '@/stores/useProfileStore'
import EmptyData from '@/components/EmptyData'

interface FollowingDialogProps {
    userId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function FollowingDialog({ userId, open, onOpenChange }: FollowingDialogProps) {
    const currentUser = useProfileStore((state) => state.profile)
    const [following, setFollowing] = useState<FollowerUser[]>([])
    const [pageLoading, setPageLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetFollowing(userId, {
        enabled: open,
    })

    const followMutation = useFollowUser()
    const unfollowMutation = useUnfollowUser()

    useEffect(() => {
        if (data) {
            const allFollowing = data.pages.flatMap((page) => page.data)
            setFollowing(allFollowing)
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
                <h2 className="text-lg font-semibold text-center">Đang theo dõi</h2>

                <div
                    className="flex-1 overflow-y-auto space-y-3 -mx-4 px-4"
                    onScroll={handleScroll}
                >
                    {initialLoading ? (
                        <div className="flex justify-center py-8">
                            <Spinner />
                        </div>
                    ) : following.length === 0 ? (
                        <EmptyData description="Chưa theo dõi ai" />
                    ) : (
                        following.map((user) => (
                            <div key={user.id} className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarImage src={user.avatarUrl} alt={user.userName} />
                                        <AvatarFallback>
                                            <FaRegUser className="size-5" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{user.userName}</p>
                                    </div>
                                </div>

                                {currentUser && currentUser.id !== user.id && (
                                    <Button
                                        size="sm"
                                        variant={user.isFollowing ? 'outline' : 'default'}
                                        onClick={() =>
                                            handleFollowToggle(user.id, user.isFollowing)
                                        }
                                        disabled={
                                            followMutation.isPending || unfollowMutation.isPending
                                        }
                                        className="shrink-0"
                                    >
                                        {user.isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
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
