import { AxiosError, AxiosResponse } from 'axios'

/** Base envelope returned by every backend response. */
export interface BaseResponse {
    statusCode: number
    message: string
    success: boolean
    error?: string
    errors?: string[]
}

export interface PaginationMeta {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
}

export interface WriteResponse extends BaseResponse {}
export interface ErrorResponse extends BaseResponse {
    error: string
    errors?: string[]
}
export interface ReadResponse<T> extends BaseResponse {
    data: T
}
export interface PaginatedResponse<T> extends BaseResponse {
    data: T[]
    pagination: PaginationMeta
}

export interface ApiErrorResponse extends AxiosError<ErrorResponse> {}
