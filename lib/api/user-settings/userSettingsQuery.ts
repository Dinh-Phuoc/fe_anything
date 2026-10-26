import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
    ApiErrorResponse,
    ReadResponse,
    UseMutationOpts,
    UseQueryOpts,
    WriteResponse,
} from '@/interfaces/responseInterfaces'
import { TourSettings, UpdateTourSettingsRequest, userSettingsApi } from './userSettingsApi'
import useProfileStore from '@/stores/useProfileStore'

export const userSettingsQueryKeys = {
    tourSettings: ['user-settings', 'tour'] as const,
}

const DEFAULT_TOUR_SETTINGS: TourSettings = {
    hasCompletedCreatePostTour: false,
    hasCompletedAiChatTour: false,
    hasCompletedStartRateTour: false,
}

export const useGetTourSettings = (options?: UseQueryOpts<TourSettings>) => {
    // Setting là dữ liệu của user đang đăng nhập -> chỉ fetch khi đã có profile.
    // Tránh gọi API khi khách chưa đăng nhập (BE trả 401 -> redirect /auth).
    const profile = useProfileStore((state) => state.profile)

    return useQuery<ReadResponse<TourSettings>, ApiErrorResponse>({
        queryKey: userSettingsQueryKeys.tourSettings,
        queryFn: () => userSettingsApi.getTourSettings(),
        staleTime: Infinity,
        enabled: !!profile,
        ...options,
    })
}

export const useUpdateTourSettings = (options?: UseMutationOpts<UpdateTourSettingsRequest>) => {
    const queryClient = useQueryClient()

    return useMutation<WriteResponse<TourSettings>, ApiErrorResponse, UpdateTourSettingsRequest>({
        mutationKey: ['user-settings', 'update-tour'],
        mutationFn: (data) => userSettingsApi.updateTourSettings(data),
        onSuccess: (response) => {
            // BE trả về toàn bộ tour settings sau khi merge -> cập nhật thẳng cache.
            queryClient.setQueryData<ReadResponse<TourSettings>>(
                userSettingsQueryKeys.tourSettings,
                (previous) => ({
                    statusCode: response.statusCode,
                    message: response.message,
                    success: response.success,
                    error: response.error,
                    errors: response.errors,
                    data: response.data ?? previous?.data ?? DEFAULT_TOUR_SETTINGS,
                }),
            )
        },
        ...options,
    })
}
