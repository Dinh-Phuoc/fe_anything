import { useQueryClient } from '@tanstack/react-query'
import { UsersQueryKey } from '@/lib/api/users/usersQueryKey'
import { useCallback } from 'react'
import { toast } from '@/components/ui/toast'
import { useRouter } from 'next/navigation'
import { WriteResponse } from '@/interfaces/responseInterfaces'

export function useLoginSuccess() {
    const queryClient = useQueryClient()
    const router = useRouter()
    const onLoginSuccess = useCallback((response: WriteResponse) => {
        // Invalidate query profile để khi chuyển về '/' lấy được user vừa đăng nhập
        queryClient.invalidateQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })

        toast.add({
            description: response.message,
            type: 'success',
        })

        window.location.href = '/'
    }, [])

    return onLoginSuccess
}
