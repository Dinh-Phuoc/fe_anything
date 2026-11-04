import { MAX_IMAGE_SIZE_MB } from '@/features/create-post/postInterface'
import { UseMutationOptions, UseQueryOptions } from '@tanstack/react-query'
import { AxiosError, AxiosHeaders } from 'axios'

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

export interface CursorPaginatedResponse<T> extends BaseResponse {
    data: T[]
    cursorPagination: CursorPaginationMeta
}
export interface WriteResponse<T = any> extends BaseResponse {
    data?: T
}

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

export interface ApiErrorResponse extends AxiosError<ErrorResponse> {}

export type UseMutationOpts<TRequest = unknown> = Omit<
    UseMutationOptions<WriteResponse, ApiErrorResponse, TRequest>,
    'mutationKey' | 'mutationFn' | 'onMutate' | 'onSuccess' | 'onError'
>

export type UseQueryOpts<T> = Omit<
    UseQueryOptions<ReadResponse<T>, ApiErrorResponse>,
    'queryKey' | 'queryFn'
>

export function createPayloadTooLargeError(
    oversizedFiles: File[],
    maxBytes = MAX_IMAGE_SIZE_MB,
): ApiErrorResponse {
    const maxMb = maxBytes / 1024 / 1024
    const names = oversizedFiles.map((f) => f.name)
    const message = `Ảnh lớn hơn ${MAX_IMAGE_SIZE_MB}MB: ${names.join(', ')}. Vui lòng chọn ảnh khác.`

    const config = { headers: new AxiosHeaders() }

    const error = new AxiosError<ErrorResponse>(
        message,
        AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        {
            status: 413,
            statusText: 'Content Too Large',
            headers: {},
            config,
            data: {
                // phải khớp field của ErrorResponse trong dự án
                statusCode: 413,
                success: false,
                message,
                error: 'PayloadTooLarge',
                errors: names.map((n) => `${n} vượt quá ${maxMb}MB`),
            } as ErrorResponse,
        },
    )

    return error as ApiErrorResponse
}
