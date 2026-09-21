import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { usersApi } from './usersApi'
import { UsersQueryKey } from './usersQueryKey'
import { ApiErrorResponse, BaseResponse, ReadResponse } from '@/interfaces/responseInterfaces'
import { Profile } from '@/stores/useProfileStore'
type UseGetProfileOptions = Omit<
    UseQueryOptions<ReadResponse<Profile>, ApiErrorResponse>,
    'queryKey' | 'queryFn'
>

interface UseGetProfileProps {
    userId?: string
    options?: UseGetProfileOptions
}

export const useGetProfile = ({ userId, options }: UseGetProfileProps = {}) => {
    return useQuery<ReadResponse<Profile>, ApiErrorResponse>({
        queryKey: [UsersQueryKey.GET_PROFILE, userId],
        queryFn: () => usersApi.getProfile(userId),
        ...options,
    })
}
