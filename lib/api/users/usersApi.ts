import { Profile } from '@/stores/useProfileStore'
import { BaseApi } from '../baseApi'
import { ReadResponse } from '@/interfaces/responseInterfaces'

export class UsersApi extends BaseApi {
    constructor() {
        super('/users')
    }

    async getProfile(userId?: string): Promise<ReadResponse<Profile>> {
        return await this.get(`/profile`, { params: { userId } })
    }
}

export const usersApi = new UsersApi()
