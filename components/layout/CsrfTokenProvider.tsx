'use client'
import { useGetCsrfToken } from '@/lib/api/auth/authQuery'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { AxiosError } from 'axios'
import { useEffect } from 'react'

/**
 * Provider lấy CSRF token + profile người dùng.
 *
 * Thiết kế:
 * - CSRF token: luôn fetch, không block UI.
 *   Cookie CSRF được set từ response của GET /auth/csrf-token và đính vào
 *   mọi request kế tiếp qua request interceptor.
 * - Profile: fetch "best-effort". Không đăng nhập (401) cũng hợp lệ — app vẫn dùng được.
 *   Chỉ set profile khi request thành công; lỗi 401 thì clear profile về null.
 *   Profile được fetch SAU khi CSRF token sẵn sàng để tránh lỗi thiếu CSRF.
 *
 * KHÔNG block render ở đây. Trang chủ và feed là public — không được
 * chặn người dùng chưa đăng nhập khỏi việc xem nội dung.
 */
export default function CsrfTokenProvider({ children }: { children: React.ReactNode }) {
    const { isFetched: csrfFetched } = useGetCsrfToken()
    const { data: profile, error } = useGetProfile(undefined, {
        // Chỉ fetch profile khi CSRF đã sẵn sàng (tránh race thiếu CSRF token)
        enabled: csrfFetched,
    })
    const setProfile = useProfileStore((state) => state.setProfile)

    useEffect(() => {
        // Lấy được profile -> lưu vào store
        if (profile) {
            setProfile(profile.data)
            return
        }

        // Lỗi 401 -> chưa đăng nhập, đảm bảo store là null
        if (error instanceof AxiosError && error.response?.status === 401) {
            setProfile(null)
        }
    }, [profile, error, setProfile])

    return <>{children}</>
}
