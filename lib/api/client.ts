import { toast } from '@/components/ui/toast'
import { config } from '@/configurations/config'
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { authApi } from './auth/authApi'
import { getCookie } from '../utils'

// Đánh dấu request đã từng retry để tránh lặp vô hạn
// __requireAuth = true nghĩa là endpoint BẮT BUỘC phải đăng nhập.
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean
    __requireAuth?: boolean
}

const CSRF_COOKIE_NAME = 'XSRF-REQUEST-TOKEN'

export const client = axios.create({
    baseURL: config.API_URL,
    withCredentials: true,
})

// Queue chống race condition khi nhiều request cùng 401
let isRefreshing = false
let refreshSubscribers: Array<(success: boolean) => void> = []

function subscribeTokenRefresh(cb: (success: boolean) => void) {
    refreshSubscribers.push(cb)
}

function onRefreshed(success: boolean) {
    refreshSubscribers.forEach((cb) => cb(success))
    refreshSubscribers = []
}

// Queue chống race condition khi nhiều request cùng 419 (thiếu/không hợp lệ CSRF)
let isRefetchingCsrf = false
let csrfSubscribers: Array<(success: boolean) => void> = []

function subscribeCsrfRefetch(cb: (success: boolean) => void) {
    csrfSubscribers.push(cb)
}

function onCsrfRefetched(success: boolean) {
    csrfSubscribers.forEach((cb) => cb(success))
    csrfSubscribers = []
}

function getSafeRedirectUrl(value: string | null) {
    if (!value) return '/'

    if (!value.startsWith('/') || value.startsWith('//')) {
        return '/'
    }

    return value
}

function redirectToLogin() {
    if (window.location.pathname === '/auth') return
    const currentUrl = window.location.pathname + window.location.search
    const safeRedirectUrl = getSafeRedirectUrl(currentUrl)
    window.location.href = `/auth?redirectUrl=${encodeURIComponent(safeRedirectUrl)}`
}

// Nhận diện lỗi liên quan CSRF từ response BE
function isCsrfError(error: AxiosError): boolean {
    const status = error.response?.status
    if (status === 419) return true // Laravel CSRF mismatch

    const message = (error.response?.data as { message?: string; error?: string } | undefined)
        ?.message
    const errField = (error.response?.data as { error?: string } | undefined)?.error

    const combined = `${message ?? ''} ${errField ?? ''}`.toLowerCase()
    return combined.includes('csrf') || combined.includes('xsrf')
}

client.interceptors.request.use((request) => {
    const crfsToken = getCookie(CSRF_COOKIE_NAME)
    if (crfsToken) {
        request.headers[CSRF_COOKIE_NAME] = crfsToken
    }
    return request
})

client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as RetryableRequestConfig | undefined

        // Mất mạng / server không phản hồi (error.response undefined)
        if (!error.response) {
            toast.add({
                title: 'Mất kết nối mạng',
                description: 'Vui lòng kiểm tra kết nối và thử lại.',
                priority: 'high',
            })
            return Promise.reject(error)
        }

        const statusCode = error.response.status

        // Lỗi server 5xx
        if (statusCode >= 500) {
            toast.add({
                title: 'Server xảy ra lỗi',
                description: 'Không thể hoàn thành yêu cầu của bạn.',
                priority: 'high',
            })
            return Promise.reject(error)
        }

        // Lỗi CSRF (419 hoặc message chứa "csrf"/"xsrf") -> refetch CSRF token rồi retry
        if (isCsrfError(error) && originalRequest && !originalRequest._retry) {
            originalRequest._retry = true

            if (isRefetchingCsrf) {
                return new Promise((resolve, reject) => {
                    subscribeCsrfRefetch((success) => {
                        if (success) {
                            // Cập nhật header CSRF mới cho request
                            const newCsrf = getCookie(CSRF_COOKIE_NAME)
                            if (newCsrf) {
                                originalRequest.headers[CSRF_COOKIE_NAME] = newCsrf
                            }
                            resolve(client(originalRequest))
                        } else {
                            reject(error)
                        }
                    })
                })
            }

            isRefetchingCsrf = true
            try {
                // Gọi API csrf-token để BE set cookie mới
                await authApi.getCsrfToken()
                isRefetchingCsrf = false
                onCsrfRefetched(true)

                // Gắn header CSRF mới và retry request gốc
                const newCsrf = getCookie(CSRF_COOKIE_NAME)
                if (newCsrf) {
                    originalRequest.headers[CSRF_COOKIE_NAME] = newCsrf
                }
                return client(originalRequest)
            } catch (csrfError) {
                isRefetchingCsrf = false
                onCsrfRefetched(false)
                return Promise.reject(csrfError)
            }
        }

        // Token hết hạn -> refresh rồi retry request gốc
        if (statusCode === 401 && originalRequest && !originalRequest._retry) {
            // Nếu chính request refresh-token bị 401 -> refresh thất bại thật sự
            if (originalRequest.url?.includes('/auth/refresh-token')) {
                // Chỉ redirect khi request refresh được trigger bởi request yêu cầu auth.
                if (originalRequest.__requireAuth) {
                    redirectToLogin()
                }
                return Promise.reject(error)
            }

            // Request public bị 401 -> KHÔNG redirect
            if (!originalRequest.__requireAuth) {
                return Promise.reject(error)
            }

            originalRequest._retry = true

            if (isRefreshing) {
                // Đợi lần refresh đang chạy hoàn tất rồi mới retry
                return new Promise((resolve, reject) => {
                    subscribeTokenRefresh((success) => {
                        if (success) {
                            resolve(client(originalRequest))
                        } else {
                            reject(error)
                        }
                    })
                })
            }

            isRefreshing = true

            try {
                await authApi.refreshToken()
                isRefreshing = false
                onRefreshed(true)
                return client(originalRequest)
            } catch (refreshError) {
                isRefreshing = false
                onRefreshed(false)
                redirectToLogin()
                return Promise.reject(refreshError)
            }
        }

        // Không đủ quyền truy cập
        if (statusCode === 403) {
            toast.add({
                title: 'Không có quyền truy cập',
                description: 'Bạn không có quyền thực hiện hành động này.',
                priority: 'high',
            })
            return Promise.reject(error)
        }

        return Promise.reject(error)
    },
)
