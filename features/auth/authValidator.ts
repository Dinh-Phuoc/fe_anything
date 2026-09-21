import { z } from 'zod'

const MAX_LENGTH_USERNAME = 255
const MAX_LENGTH_PASSWORD = 255

export const signInSchema = z.object({
    UserName: z
        .string()
        .trim()
        .min(6, 'Tên đăng nhập cần ít nhất 6 ký tự')
        .max(MAX_LENGTH_USERNAME, 'Tên đăng nhập không được vượt quá 255 ký tự'),
    Password: z
        .string()
        .min(8, 'Mật khẩu cần ít nhất 8 ký tự')
        .max(MAX_LENGTH_PASSWORD, 'Mật khẩu không được vượt quá 72 ký tự'),
})

export const signUpSchema = signInSchema
    .extend({
        Email: z.string().trim().email('Email không hợp lệ'),
    })
    .extend({
        confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu').max(MAX_LENGTH_PASSWORD),
    })
    .refine((data) => data.Password === data.confirmPassword, {
        message: 'Mật khẩu xác nhận chưa khớp',
        path: ['confirmPassword'],
    })

export type SignInInput = z.infer<typeof signInSchema>
export type SignUpInput = z.infer<typeof signUpSchema>
