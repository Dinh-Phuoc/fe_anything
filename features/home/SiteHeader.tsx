'use client'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/lib/api/auth/authQuery'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'
import { siteHeaderWrapper } from './SiteHeader.style'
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
import { Fragment, useEffect, useState } from 'react'
import { AxiosError } from 'axios'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import { useQueryClient } from '@tanstack/react-query'
import { UsersQueryKey } from '@/lib/api/users/usersQueryKey'
import { AuthQueryKey } from '@/lib/api/auth/authQueryKey'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { CircleUserRound, LogOut, MessageCircleQuestionMark } from 'lucide-react'

export function SiteHeader() {
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const { mutate: logout } = useLogout()
    const { data: profileData, error: profileError } = useGetProfile()
    const profile = useProfileStore((state) => state.profile)
    const setProfile = useProfileStore((state) => state.setProfile)
    const queryClient = useQueryClient()
    const router = useRouter()

    useEffect(() => {
        if (profileData) {
            setProfile(profileData.data)
            return
        }

        // Request /profile trả 401 -> chưa đăng nhập, đảm bảo store là null
        if (profileError instanceof AxiosError && profileError.response?.status === 401) {
            setProfile(null)
        }
    }, [profileData, profileError, setProfile])

    const handleLogout = () => {
        setIsLoggingOut(true)
        logout(undefined, {
            onSuccess: () => {
                // Bước 1: Clear profile NGAY trong store để UI đăng nhập hiển thị lập tức
                setProfile(null)

                // Bước 2: Huỷ mọi query profile đang chạy (tránh race ghi đè profile sau logout)
                queryClient.cancelQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

                // Bước 3: Xoá cache profile để chắc chắn không còn data cũ
                queryClient.removeQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

                // Bước 4: Refetch CSRF token để token cũ được thay bằng token mới từ BE
                // (sau logout, session cũ hết hạn, cookie CSRF cũ có thể không khớp với session mới)
                queryClient.invalidateQueries({ queryKey: [AuthQueryKey.CSRF_TOKEN] })

                setIsLoggingOut(false)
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
                {profile ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={<ProfileAvatar onlyAvatar userId={profile.id} />}
                        />
                        <DropdownMenuContent className="w-auto max-w-80 text-black">
                            <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                    <ProfileAvatar
                                        userId={profile.id}
                                        extra={<p className="text-sm truncate max-w-[100px]"></p>}
                                    />
                                </DropdownMenuLabel>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem className="h-10 cursor-pointer">
                                    <CircleUserRound />
                                    Trang cá nhân
                                </DropdownMenuItem>
                                <DropdownMenuItem className="h-10 cursor-pointer">
                                    <MessageCircleQuestionMark />
                                    Báo lỗi và góp ý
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
                ) : (
                    <Button
                        className="cursor-pointer"
                        size="lg"
                        onClick={() => router.push('/auth')}
                    >
                        Đăng nhập
                    </Button>
                )}
            </header>

            <Dialog open={isLoggingOut}>
                <DialogContent showCloseButton={false} className="max-w-40">
                    <div className="flex items-center gap-2">
                        <Spinner />
                        <p>Đang đăng xuất</p>
                    </div>
                </DialogContent>
            </Dialog>
        </Fragment>
    )
}
