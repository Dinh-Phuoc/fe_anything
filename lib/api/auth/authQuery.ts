import { useMutation, useQuery } from '@tanstack/react-query'
import { authApi } from './authApi'
import { RegisterRequest, LoginRequest, GoogleLoginRequest } from './authInterface'
import { AuthQueryKey } from './authQueryKey'
import { ApiErrorResponse, WriteResponse } from '@/interfaces/responseInterfaces'

export const useGetCsrfToken = () => {
    return useQuery({
        queryKey: [AuthQueryKey.CSRF_TOKEN],
        queryFn: () => authApi.getCsrfToken(),
    })
}

export const useHelloRateAnything = () => {
    return useQuery({
        queryKey: [AuthQueryKey.HELLO_RATEANYTHING],
        queryFn: () => authApi.helloRateAnything(),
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
    return useMutation<WriteResponse, ApiErrorResponse>({
        mutationKey: [AuthQueryKey.LOGOUT],
        mutationFn: () => authApi.logout(),
    })
}

export const useGoogleLogin = () => {
    return useMutation<WriteResponse, ApiErrorResponse, GoogleLoginRequest>({
        mutationKey: [AuthQueryKey.GOOGLE_LOGIN],
        mutationFn: (payload: GoogleLoginRequest) => authApi.googleLogin(payload),
    })
}
