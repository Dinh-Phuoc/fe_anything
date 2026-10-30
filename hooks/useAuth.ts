import { toast } from '@/components/ui/toast'
import { useLogout } from '@/lib/api/auth/authQuery'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { UsersQueryKey } from '@/lib/api/users/usersQueryKey'
import { AuthQueryKey } from '@/lib/api/auth/authQueryKey'
import { userSettingsQueryKeys } from '@/lib/api/user-settings/userSettingsQuery'
import { PostQueryKey } from '@/lib/api/post/postQueryKey'
export const useAuth = () => {
    const { mutate: logout } = useLogout()
    const setProfile = useProfileStore((state) => state.setProfile)
    const queryClient = useQueryClient()
    const router = useRouter()
    const onLogout = ({
        onProgress,
        onSuccess,
        onError,
    }: {
        onProgress: () => void
        onSuccess: () => void
        onError: () => void
    }) => {
        onProgress?.()
        logout(undefined, {
            onSuccess: () => {
                // Clear profile NGAY trong store để UI đăng nhập hiển thị lập tức
                setProfile(null)

                // Huỷ mọi query profile đang chạy (tránh race ghi đè profile sau logout)
                queryClient.cancelQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

                // Xoá cache profile để chắc chắn không còn data cũ
                queryClient.removeQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

                // Xoá cache user-settings (tour settings) để user sau không bị dùng nhầm
                // setting của user trước (staleTime = Infinity nên không tự refetch).
                queryClient.removeQueries({ queryKey: userSettingsQueryKeys.tourSettings })

                // Refetch CSRF token để token cũ được thay bằng token mới từ BE
                queryClient.invalidateQueries({ queryKey: [AuthQueryKey.CSRF_TOKEN] })

                // Xóa cachhe post
                queryClient.removeQueries({ queryKey: [PostQueryKey.GET_POSTS] })

                onSuccess?.()
                router.push('/auth')
                toast.add({
                    description: 'Đăng xuất thành công',
                    type: 'success',
                })
            },
            onError: (error) => {
                onError?.()
                toast.add({
                    description: error.response?.data.message,
                    type: 'error',
                })
            },
        })
    }
    return { onLogout }
}
