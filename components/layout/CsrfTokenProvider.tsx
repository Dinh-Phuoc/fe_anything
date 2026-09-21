'use client'
import { useGetCsrfToken } from '@/lib/api/auth/authQuery'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { useEffect } from 'react'

export default function CsrfTokenProvider({ children }: { children: React.ReactNode }) {
    const { data: _csrfToken } = useGetCsrfToken()
    const { data: profileData } = useGetProfile()
    const setProfile = useProfileStore((state) => state.setProfile)

    useEffect(() => {
        if (!profileData) return

        setProfile(profileData.data)
    }, [profileData?.data])

    return <>{children}</>
}
