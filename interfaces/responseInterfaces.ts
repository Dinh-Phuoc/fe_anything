import { UseMutationOptions, UseQueryOptions } from '@tanstack/react-query'
import { AxiosError } from 'axios'

/** Base envelope returned by every backend response. */
export interface BaseResponse {
    statusCode: number
    message: string
    success: boolean
    error?: string
    errors?: string[]
}

export interface PagePaginationMeta {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
}

export interface CursorPaginationMeta {
    nextCursor: string
    hasNext: boolean
}

export interface WriteResponse extends BaseResponse {}
export interface UploadResponse<T> extends ReadResponse<T> {}
export interface ErrorResponse extends BaseResponse {
    error: string
    errors?: string[]
}
export interface ReadResponse<T> extends BaseResponse {
    data: T
}
export interface PagePaginatedResponse<T> extends BaseResponse {
    data: T[]
    pagePagination: PagePaginationMeta
}

export interface CursorPaginatedResponse<T> extends BaseResponse {
    data: T[]
    cursorPagination: CursorPaginationMeta
}

export interface ApiErrorResponse extends AxiosError<ErrorResponse> {}

export type UseMutationOpts<TRequest = unknown> = Omit<
    UseMutationOptions<WriteResponse, ApiErrorResponse, TRequest>,
    'mutationKey' | 'mutationFn'
>

export type UseQueryOpts<TResponse = ReadResponse<unknown>> = Omit<
    UseQueryOptions<TResponse, ApiErrorResponse>,
    'queryKey' | 'queryFn'
>
