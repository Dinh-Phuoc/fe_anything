import { AxiosRequestConfig, AxiosResponse } from 'axios'
import { client } from './client'

/**
 * Cờ tuỳ chọn cho các method trong BaseApi.
 * - requireAuth: true -> request BẮT BUỘC phải đăng nhập.
 *                Khi 401 mà không refresh được, axios interceptor sẽ
 *                redirect tới /auth.
 *                Mặc định: false (request public — khách vãng lai được gọi).
 */
export interface BaseApiOptions {
    requireAuth?: boolean
    rawData?: boolean
}

export class BaseApi {
    constructor(protected baseURL: string) {}

    private attachAuthFlag<T>(config?: AxiosRequestConfig, requireAuth?: boolean): T {
        // Gắn cờ __requireAuth vào config để interceptor biết có cần
        // redirect khi 401 hay không.
        const merged = { ...(config ?? {}), __requireAuth: requireAuth } as T
        return merged
    }

    protected async get<T>(
        url: string,
        config?: AxiosRequestConfig,
        options?: BaseApiOptions,
    ): Promise<T | AxiosResponse<any, any, {}, any>> {
        const response = await client.get(
            `${this.baseURL}${url}`,
            this.attachAuthFlag<AxiosRequestConfig>(config, options?.requireAuth),
        )
        return options?.rawData ? response : response.data
    }

    protected async post<T>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig,
        options?: BaseApiOptions,
    ): Promise<T> {
        const response = await client.post(
            `${this.baseURL}${url}`,
            data,
            this.attachAuthFlag<AxiosRequestConfig>(config, options?.requireAuth),
        )
        return response.data
    }

    protected async patch<T>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig,
        options?: BaseApiOptions,
    ): Promise<T> {
        const response = await client.patch(
            `${this.baseURL}${url}`,
            data,
            this.attachAuthFlag<AxiosRequestConfig>(config, options?.requireAuth),
        )
        return response.data
    }

    protected async put<T>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig,
        options?: BaseApiOptions,
    ): Promise<T> {
        const response = await client.put(
            `${this.baseURL}${url}`,
            data,
            this.attachAuthFlag<AxiosRequestConfig>(config, options?.requireAuth),
        )
        return response.data
    }

    protected async delete<T>(
        url: string,
        config?: AxiosRequestConfig,
        options?: BaseApiOptions,
    ): Promise<T> {
        const response = await client.delete(
            `${this.baseURL}${url}`,
            this.attachAuthFlag<AxiosRequestConfig>(config, options?.requireAuth),
        )
        return response.data
    }
}
