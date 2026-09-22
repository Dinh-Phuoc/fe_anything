'use client'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

/**
 * Hook kiểm tra trạng thái đăng nhập cho các action cần auth
 * (đăng bài, yêu thích, bình luận...).
 *
 * Trả về:
 *  - `isAuthenticated`: true nếu đã có profile trong store.
 *  - `requireAuth()`: redirect tới /auth?redirectUrl=<currentUrl> nếu chưa đăng nhập,
 *    trả về true nếu đã đăng nhập (gọi được action).
 *
 * Cách dùng trong component:
 *   const { isAuthenticated, requireAuth } = useRequireAuth()
 *   const handleLike = () => {
 *       if (!requireAuth()) return // đã redirect, không làm gì thêm
 *       // tiếp tục logic like...
 *   }
 */
export function useRequireAuth() {
    const profile = useProfileStore((state) => state.profile)
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const isAuthenticated = !!profile

    const requireAuth = useCallback((): boolean => {
        if (profile) return true

        // Đang ở trang auth -> không redirect nữa
        if (pathname === '/auth') return false

        const currentUrl = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '')
        router.push(`/auth?redirectUrl=${encodeURIComponent(currentUrl)}`)
        return false
    }, [profile, pathname, searchParams, router])

    return { isAuthenticated, requireAuth }
}
