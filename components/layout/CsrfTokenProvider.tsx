'use client'
import { useGetCsrfToken } from '@/lib/api/auth/authQuery'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { AxiosError } from 'axios'
import { useEffect } from 'react'
import Logo from '../Logo'

export default function CsrfTokenProvider({ children }: { children: React.ReactNode }) {
    const { isLoading: csrfLoading } = useGetCsrfToken()
    const { data: profile, error, isLoading: isLoadingProfile } = useGetProfile()
    const setProfile = useProfileStore((state) => state.setProfile)
    const setProfileLoading = useProfileStore((state) => state.setProfileLoading)

    useEffect(() => {
        setProfileLoading(isLoadingProfile)

        // Lấy được profile -> lưu vào store
        if (profile) {
            setProfile(profile.data)
            return
        }

        // Lỗi 401 -> chưa đăng nhập, đảm bảo store là null
        if (error instanceof AxiosError && error.response?.status === 401) {
            setProfile(null)
        }
    }, [profile, error, isLoadingProfile, setProfile, setProfileLoading])

    if (csrfLoading || isLoadingProfile) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Logo />
            </div>
        )
    }

    return <>{children}</>
}
