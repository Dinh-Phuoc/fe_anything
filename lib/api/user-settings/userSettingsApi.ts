import { BaseApi } from '../baseApi'
import { ReadResponse, WriteResponse } from '@/interfaces/responseInterfaces'

export interface TourSettings {
    hasCompletedCreatePostTour: boolean
    hasCompletedAiChatTour: boolean
    hasCompletedStartRateTour: boolean
}

/**
 * Payload cập nhật tour settings.
 * Field nào không gửi đi (undefined) sẽ được BE giữ nguyên giá trị hiện tại.
 */
export interface UpdateTourSettingsRequest {
    hasCompletedCreatePostTour?: boolean
    hasCompletedAiChatTour?: boolean
    hasCompletedStartRateTour?: boolean
}

export class UserSettingsApi extends BaseApi {
    constructor() {
        super('/users/settings')
    }

    async getTourSettings(): Promise<ReadResponse<TourSettings>> {
        return (await this.get('/tour', undefined, {
            requireAuth: true,
        })) as ReadResponse<TourSettings>
    }

    async updateTourSettings(
        data: UpdateTourSettingsRequest,
    ): Promise<WriteResponse<TourSettings>> {
        return (await this.put('/tour', data, undefined, {
            requireAuth: true,
        })) as ReadResponse<TourSettings>
    }
}

export const userSettingsApi = new UserSettingsApi()
