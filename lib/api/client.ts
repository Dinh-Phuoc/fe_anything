import { toast } from '@/components/ui/toast'
import { config } from '@/configurations/config'
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { authApi } from './auth/authApi'
import { getCookie } from '../utils'

// Đánh dấu request đã từng retry để tránh lặp vô hạn
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean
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

function redirectToLogin() {
    if (window.location.pathname === '/auth') return
    const currentUrl = window.location.pathname + window.location.search
    window.location.href = `/auth?redirectUrl=${encodeURIComponent(currentUrl)}`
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

        // Token hết hạn -> refresh rồi retry request gốc
        if (statusCode === 401 && originalRequest && !originalRequest._retry) {
            // Nếu chính request refresh-token bị 401 -> không refresh nữa, logout luôn
            if (originalRequest.url?.includes('/auth/refresh-token')) {
                redirectToLogin()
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
                console.log('🚀 ~ Hello')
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
