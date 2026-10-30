import { WriteResponse } from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import { GoogleLoginRequest, LoginRequest, RegisterRequest } from './authInterface'

export class AuthApi extends BaseApi {
    constructor() {
        super('/auth')
    }

    async getCsrfToken(): Promise<void> {
        return (await this.get(`/csrf-token`)) as void
    }

    async helloRateAnything(): Promise<string> {
        return (await this.get(`/hello-rateanything`)) as string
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

    async logout(): Promise<WriteResponse> {
        return this.post(`/logout`)
    }

    async googleLogin(data: GoogleLoginRequest): Promise<WriteResponse> {
        return this.post(`/google`, data)
    }
}

export const authApi = new AuthApi()
