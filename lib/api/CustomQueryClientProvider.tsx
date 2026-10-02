'use client'
import { QueryClient, QueryCache, MutationCache, QueryClientProvider } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast'
import { AxiosError } from 'axios'
import { useState } from 'react'

export function CustomQueryClientProvider({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        // Dữ liệu được coi là "tươi" trong 30s, tránh refetch liên tục không cần thiết
                        staleTime: 30 * 1000,

                        // Cache giữ trong bộ nhớ 5 phút sau khi không còn component nào dùng
                        gcTime: 5 * 60 * 1000,

                        // Không cần refetch mỗi lần focus lại tab — tuỳ sản phẩm, dashboard realtime thì nên bật true
                        refetchOnWindowFocus: false,

                        // Tự động refetch khi mạng có lại (hữu ích khi mất mạng)
                        refetchOnReconnect: true,

                        // Không refetch lại khi component mount nếu data còn "tươi"
                        refetchOnMount: true,

                        // Retry thông minh: không retry lỗi 4xx (401/403/404...) vì retry cũng sẽ fail y hệt
                        retry: (failureCount, error) => {
                            if (error instanceof AxiosError) {
                                const status = error.response?.status
                                // Không retry lỗi client (400-499) - đã được interceptor axios xử lý riêng
                                if (status && status >= 400 && status < 500) {
                                    return false
                                }
                            }
                            // Chỉ retry tối đa 2 lần cho lỗi network/server
                            return failureCount < 2
                        },

                        // Backoff tăng dần: 1s, 2s, tối đa 10s — tránh spam server khi đang down
                        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
                    },
                    mutations: {
                        // Mutation (POST/PUT/DELETE) mặc định không nên tự động retry
                        // vì có thể gây side-effect trùng lặp (VD: tạo đơn hàng 2 lần)
                        retry: false,
                    },
                },

                // Xử lý lỗi tập trung cho mọi query không có onError riêng
                queryCache: new QueryCache({
                    onError: (error) => {
                        if (error instanceof AxiosError) {
                            const status = error.response?.status
                            // Lỗi 401/403/5xx đã được toast ở axios interceptor rồi -> tránh toast trùng lặp
                            if (status && [401, 403, 419].includes(status)) return
                            if (status && status >= 500) return

                            // Các lỗi khác (400, 404, validate...) thì toast ở đây
                            toast.add({
                                title: 'Không thể tải dữ liệu',
                                description: error.response?.data?.message ?? 'Đã có lỗi xảy ra.',
                                priority: 'low',
                            })
                        }
                    },
                }),

                // Xử lý lỗi tập trung cho mutation không có onError riêng
                mutationCache: new MutationCache({
                    onError: (error) => {
                        if (error instanceof AxiosError) {
                            const status = error.response?.status
                            if (status && [401, 403, 419, 400].includes(status)) return
                            if (status && status >= 500) {
                                toast.add({
                                    title: 'Thao tác thất bại',
                                    description:
                                        error.response?.data?.message ?? 'Đã có lỗi xảy ra.',
                                    priority: 'low',
                                })
                                return
                            }
                        }
                    },
                }),
            }),
    )

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
