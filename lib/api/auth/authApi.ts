import { WriteResponse } from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import { LoginRequest, RegisterRequest } from './authInterface'

export class AuthApi extends BaseApi {
    constructor() {
        super('/auth')
    }

    async getCsrfToken(): Promise<void> {
        return this.get(`/csrf-token`)
    }

    async refreshToken(): Promise<void> {
        return this.post(`/refresh-token`)
    }

    async login(data: LoginRequest): Promise<WriteResponse> {
        return this.post(`/login`, data)
    }

    async register(data: RegisterRequest): Promise<WriteResponse> {
        return this.post(`/register`, data)
    }

    async logout(): Promise<void> {
        return this.post(`/logout`)
    }
}

export const authApi = new AuthApi()
