import { useMutation, useQuery } from '@tanstack/react-query'
import { authApi } from './authApi'
import { RegisterRequest } from './authInterface'
import { LoginRequest } from './authInterface'
import { AuthQueryKey } from './authQueryKey'
import { ApiErrorResponse, WriteResponse } from '@/interfaces/responseInterfaces'

export const useGetCsrfToken = () => {
    return useQuery({
        queryKey: [AuthQueryKey.CSRF_TOKEN],
        queryFn: () => authApi.getCsrfToken(),
    })
}

export const useLogin = () => {
    return useMutation<WriteResponse, ApiErrorResponse, LoginRequest>({
        mutationKey: [AuthQueryKey.LOGIN],
        mutationFn: (payload: LoginRequest) => {
            return authApi.login(payload)
        },
    })
}

export const useRegister = () => {
    return useMutation<WriteResponse, ApiErrorResponse, RegisterRequest>({
        mutationKey: [AuthQueryKey.REGISTER],
        mutationFn: (payload: RegisterRequest) => authApi.register(payload),
    })
}

export const useRefreshToken = () => {
    return useMutation({
        mutationKey: [AuthQueryKey.REFRESH_TOKEN],
        mutationFn: () => authApi.refreshToken(),
    })
}

export const useLogout = () => {
    return useMutation({
        mutationKey: [AuthQueryKey.LOGOUT],
        mutationFn: () => authApi.logout(),
    })
}
