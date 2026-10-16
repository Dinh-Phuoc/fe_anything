import { Profile } from '@/stores/useProfileStore'
import { BaseApi } from '../baseApi'
import { ReadResponse } from '@/interfaces/responseInterfaces'

export class UsersApi extends BaseApi {
    constructor() {
        super('/users')
    }

    async getProfile(
        params?: Record<string, string | number | boolean> | undefined,
    ): Promise<ReadResponse<Profile>> {
        return (await this.get(
            `/profile`,
            { params },
            { requireAuth: false },
        )) as ReadResponse<Profile>
    }
}

export const usersApi = new UsersApi()
