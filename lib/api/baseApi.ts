import { AxiosRequestConfig } from 'axios'
import { client } from './client'

export class BaseApi {
    constructor(protected baseURL: string) {}

    protected async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        const response = await client.get(`${this.baseURL}${url}`, config)
        return response.data
    }

    protected async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        const response = await client.post(`${this.baseURL}${url}`, data, config)
        return response.data
    }

    protected async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        const response = await client.patch(`${this.baseURL}${url}`, data, config)
        return response.data
    }

    protected async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        const response = await client.put(`${this.baseURL}${url}`, data, config)
        return response.data
    }

    protected async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        const response = await client.delete(`${this.baseURL}${url}`, config)
        return response.data
    }
}
