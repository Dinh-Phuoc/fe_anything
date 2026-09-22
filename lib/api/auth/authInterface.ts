export interface LoginRequest {
    UserName: string
    Password: string
}

export interface RegisterRequest {
    UserName: string
    Password: string
    Email: string
}

export interface GoogleLoginRequest {
    IdToken: string
}
