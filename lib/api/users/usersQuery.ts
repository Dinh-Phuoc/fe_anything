import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { usersApi } from './usersApi'
import { UsersQueryKey } from './usersQueryKey'
import { ApiErrorResponse, ReadResponse } from '@/interfaces/responseInterfaces'
import { Profile } from '@/stores/useProfileStore'

type UseGetProfileQueryOptions = Omit<
    UseQueryOptions<ReadResponse<Profile>, ApiErrorResponse>,
    'queryKey' | 'queryFn'
>

export const useGetProfile = (
    params?: Record<string, string | number | boolean> | undefined,
    options?: UseGetProfileQueryOptions,
) => {
    return useQuery<ReadResponse<Profile>, ApiErrorResponse>({
        queryKey: [UsersQueryKey.GET_PROFILE, params],
        queryFn: () => usersApi.getProfile(params),
        ...options,
    })
}
