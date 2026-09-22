import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { usersApi } from './usersApi'
import { UsersQueryKey } from './usersQueryKey'
import { ApiErrorResponse, ReadResponse } from '@/interfaces/responseInterfaces'
import { Profile } from '@/stores/useProfileStore'

type UseGetProfileQueryOptions = Omit<
    UseQueryOptions<ReadResponse<Profile>, ApiErrorResponse>,
    'queryKey' | 'queryFn'
>

interface UseGetProfileProps {
    userId?: string
    /**
     * Tuỳ chọn truyền vào useQuery (vd: enabled, staleTime...).
     * Tiện cho việc chờ CSRF token trước khi fetch profile.
     */
    options?: UseGetProfileQueryOptions
}

/**
 * Lấy profile user hiện tại (hoặc user bất kỳ qua userId).
 *
 * Ví dụ:
 *   const { data } = useGetProfile()                              // user hiện tại
 *   const { data } = useGetProfile({ userId: 'abc' })             // user cụ thể
 *   const { data } = useGetProfile(undefined, { enabled: csrfFetched }) // chờ CSRF
 *   const { data } = useGetProfile({ userId: 'abc' }, { enabled: csrfFetched })
 *   const { data } = useGetProfile('abc')                          // shorthand: userId string
 */
export const useGetProfile = (
    props: string | UseGetProfileProps | undefined = {},
    options?: UseGetProfileQueryOptions,
) => {
    // Hỗ trợ overload: useGetProfile('abc') -> lấy profile của user 'abc'
    //                  useGetProfile({ userId, options }) -> đầy đủ
    //                  useGetProfile(undefined, options) -> current user + options
    let userId: string | undefined
    let optionsProp: UseGetProfileQueryOptions | undefined

    if (typeof props === 'string') {
        userId = props
    } else {
        userId = props.userId
        optionsProp = props.options
    }

    const mergedOptions = { ...(optionsProp ?? {}), ...(options ?? {}) }

    return useQuery<ReadResponse<Profile>, ApiErrorResponse>({
        queryKey: [UsersQueryKey.GET_PROFILE, userId],
        queryFn: () => usersApi.getProfile(userId),
        ...mergedOptions,
    })
}
