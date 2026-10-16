import { z } from 'zod'

const MAX_LENGTH_USERNAME = 20
const MAX_LENGTH_PASSWORD = 255

export const signInSchema = z.object({
    Email: z.string().trim().email('Email không hợp lệ'),
    Password: z
        .string()
        .min(8, 'Mật khẩu cần ít nhất 8 ký tự')
        .max(MAX_LENGTH_PASSWORD, 'Mật khẩu không được vượt quá 72 ký tự'),
})

export const signUpSchema = signInSchema
    .extend({
        UserName: z
            .string()
            .trim()
            .min(6, 'Tên người dùng cần ít nhất 6 ký tự')
            .max(
                MAX_LENGTH_USERNAME,
                `Tên người dùng không được vượt quá ${MAX_LENGTH_USERNAME} ký tự`,
            )
            .regex(
                /^[a-zA-Z0-9_.]+$/,
                'Tên người dùng chỉ được chứa chữ cái, số, dấu gạch dưới (_), dấu chấm (.)',
            ),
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
