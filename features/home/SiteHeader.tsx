'use client'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import useProfileStore from '@/stores/useProfileStore'
import { siteHeaderWrapper } from './style'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import { Fragment, useEffect, useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { CircleUserRound, LogOut, MessageCircleQuestionMark } from 'lucide-react'
import { CreatePostButton } from '../create-post/CreatePostButton'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import { Tooltip } from '@/components/ui/tooltip'
import { useMediaQuery } from 'react-responsive'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import { Skeleton } from '@/components/ui/skeleton'
export function SiteHeader() {
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const { onLogout } = useAuth()
    const isMobile = useMediaQuery({ maxWidth: 767 })
    const { data: profile, isLoading: profileLoading } = useGetProfile()

    const setProfile = useProfileStore((state) => state.setProfile)

    useEffect(() => {
        // Lấy được profile -> lưu vào store
        if (profile) {
            setProfile(profile.data)
            return
        }
    }, [profile, setProfile])

    return (
        <Fragment>
            <header className={siteHeaderWrapper}>
                <Logo />
                {!isMobile && (
                    <div className="flex items-center gap-2">
                        <Tooltip content={<p>Tạo đánh giá</p>} contentProps={{ side: 'bottom' }}>
                            {/* div rỗng để truyền asChild cho Tooltip */}
                            <div>
                                <CreatePostButton />
                            </div>
                        </Tooltip>

                        <NotificationBell />

                        <DropdownMenu>
                            {profileLoading ? (
                                <Skeleton className="w-8 h-8 rounded-full" />
                            ) : (
                                <DropdownMenuTrigger>
                                    <ProfileAvatar
                                        avatarUrl={profile.data.avatarUrl}
                                        userName={profile.data.userName}
                                        onlyAvatar
                                        rootClassName="cursor-pointer"
                                    />
                                </DropdownMenuTrigger>
                            )}
                            <DropdownMenuContent className="w-auto max-w-80 text-black">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>
                                        <ProfileAvatar
                                            avatarUrl={profile?.data.avatarUrl}
                                            userName={profile?.data.userName}
                                            extra={
                                                <p className="text-sm truncate max-w-[100px]"></p>
                                            }
                                        />
                                    </DropdownMenuLabel>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                    <DropdownMenuItem className="h-10 cursor-pointer">
                                        <Link
                                            className="flex items-center gap-2 w-[190px]"
                                            href={`/connoisseur/${profile?.data.id}`}
                                        >
                                            <CircleUserRound />
                                            Trang cá nhân
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="h-10 cursor-pointer">
                                        <Link
                                            className="flex items-center gap-2 w-[190px]"
                                            href="https://www.facebook.com/saru.an.169"
                                            target="_blank"
                                        >
                                            <MessageCircleQuestionMark />
                                            Báo lỗi và góp ý
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                    <Button
                                        variant="ghost"
                                        className="w-full h-10 justify-start text-red-500 hover:text-red-500"
                                        onClick={() =>
                                            onLogout({
                                                onProgress: () => setIsLoggingOut(true),
                                                onSuccess: () => setIsLoggingOut(false),
                                                onError: () => setIsLoggingOut(false),
                                            })
                                        }
                                    >
                                        <LogOut />
                                        Đăng xuất
                                    </Button>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}
            </header>

            {!isMobile && (
                <Dialog open={isLoggingOut}>
                    <DialogContent showCloseButton={false} className="max-w-40">
                        <div className="flex items-center gap-2">
                            <Spinner />
                            <p>Đang đăng xuất</p>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </Fragment>
    )
}
