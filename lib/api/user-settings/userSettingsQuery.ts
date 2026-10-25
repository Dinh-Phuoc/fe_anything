import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
    ApiErrorResponse,
    ReadResponse,
    UseMutationOpts,
    UseQueryOpts,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { TourSettings, UpdateTourSettingsRequest, userSettingsApi } from './userSettingsApi'

export const userSettingsQueryKeys = {
    tourSettings: ['user-settings', 'tour'] as const,
}

export const useGetTourSettings = (options?: UseQueryOpts<TourSettings>) => {
    return useQuery<ReadResponse<TourSettings>, ApiErrorResponse>({
        queryKey: userSettingsQueryKeys.tourSettings,
        queryFn: () => userSettingsApi.getTourSettings(),
        staleTime: Infinity,
        ...options,
    })
}

export const useUpdateTourSettings = (options?: UseMutationOpts) => {
    const queryClient = useQueryClient()

    return useMutation<WriteResponse<TourSettings>, ApiErrorResponse, UpdateTourSettingsRequest>({
        mutationKey: ['user-settings', 'update-tour'],
        mutationFn: (data) => userSettingsApi.updateTourSettings(data),
        onSuccess: (response) => {
            queryClient.setQueryData<WriteResponse<TourSettings>>(
                userSettingsQueryKeys.tourSettings,
                response,
            )
        },
        ...options,
    })
}
