import { BaseApi } from '../baseApi'
import { ReadResponse, WriteResponse } from '@/interfaces/responseInterfaces'

export interface TourSettings {
    hasCompletedCreatePostTour: boolean
    hasCompletedAiChatTour: boolean
}

export interface UpdateTourSettingsRequest {
    hasCompletedCreatePostTour: boolean
    hasCompletedAiChatTour: boolean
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
