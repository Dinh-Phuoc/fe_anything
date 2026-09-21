'use client'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { useGetCsrfToken, useLogout } from '@/lib/api/auth/authQuery'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'
import { siteHeaderWrapper } from './SiteHeader.style'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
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

export function SiteHeader() {
    const { data: _csrfToken } = useGetCsrfToken()
    const { mutate: logout } = useLogout()
    const profile = useProfileStore((state) => state.profile)
    console.log('🚀 ~ SiteHeader ~ profile:', profile)
    const router = useRouter()
    return (
        <header className={siteHeaderWrapper}>
            <Logo />
            {profile ? (
                <DropdownMenu>
                    <DropdownMenuTrigger render={<ProfileAvatar />} />
                    <DropdownMenuContent>
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuItem>Profile</DropdownMenuItem>
                            <DropdownMenuItem>Billing</DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <Button
                                variant="destructive"
                                className="w-full justify-start"
                                onClick={() => logout()}
                            >
                                Đăng xuất
                            </Button>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <Button className="cursor-pointer" size="lg" onClick={() => router.push('/auth')}>
                    Đăng nhập
                </Button>
            )}
        </header>
    )
}
