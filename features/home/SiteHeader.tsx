'use client'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/lib/api/auth/authQuery'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'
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
import { toast } from '@/components/ui/toast'
import { Fragment, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { UsersQueryKey } from '@/lib/api/users/usersQueryKey'
import { AuthQueryKey } from '@/lib/api/auth/authQueryKey'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { CircleUserRound, LogOut, MessageCircleQuestionMark } from 'lucide-react'
import { useShallow } from 'zustand/shallow'
import { CreatePostButton } from '../create-post/CreatePostButton'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import { Tooltip } from '@/components/ui/tooltip'
import { useMediaQuery } from 'react-responsive'
import Link from 'next/link'
export function SiteHeader() {
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const { mutate: logout } = useLogout()
    const isMobile = useMediaQuery({ maxWidth: 768 })
    const { profile, setProfile } = useProfileStore(
        useShallow((state) => ({
            profile: state.profile,
            setProfile: state.setProfile,
        })),
    )
    const queryClient = useQueryClient()
    const router = useRouter()

    const handleLogout = () => {
        setIsLoggingOut(true)
        logout(undefined, {
            onSuccess: () => {
                // Clear profile NGAY trong store để UI đăng nhập hiển thị lập tức
                setProfile(null)

                // Huỷ mọi query profile đang chạy (tránh race ghi đè profile sau logout)
                queryClient.cancelQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

                // Xoá cache profile để chắc chắn không còn data cũ
                queryClient.removeQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

                // Refetch CSRF token để token cũ được thay bằng token mới từ BE
                queryClient.invalidateQueries({ queryKey: [AuthQueryKey.CSRF_TOKEN] })

                setIsLoggingOut(false)
                router.push('/auth')
                toast.add({
                    description: 'Đăng xuất thành công',
                    type: 'success',
                })
            },
            onError: (error) => {
                setIsLoggingOut(false)

                toast.add({
                    description: error.response?.data.message,
                    type: 'error',
                })
            },
        })
    }

    return (
        <Fragment>
            <header className={siteHeaderWrapper}>
                <Logo />
                {!isMobile && (
                    <div className="flex items-center gap-2">
                        {profile ? (
                            <>
                                <Tooltip
                                    content={<p>Tạo đánh giá</p>}
                                    contentProps={{ side: 'bottom' }}
                                >
                                    {/* div rỗng để truyền asChild cho Tooltip */}
                                    <div>
                                        <CreatePostButton />
                                    </div>
                                </Tooltip>

                                <NotificationBell />

                                <DropdownMenu>
                                    <DropdownMenuTrigger>
                                        <ProfileAvatar
                                            avatarUrl={profile.avatarUrl}
                                            userName={profile.userName}
                                            onlyAvatar
                                            rootClassName="cursor-pointer"
                                        />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-auto max-w-80 text-black">
                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel>
                                                <ProfileAvatar
                                                    avatarUrl={profile.avatarUrl}
                                                    userName={profile.userName}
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
                                                    href={`/connoisseur/${profile.id}`}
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
                                                onClick={handleLogout}
                                            >
                                                <LogOut />
                                                Đăng xuất
                                            </Button>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </>
                        ) : (
                            <Button
                                className="cursor-pointer"
                                size="lg"
                                onClick={() => router.push('/auth')}
                            >
                                Đăng nhập
                            </Button>
                        )}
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
