'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle2, LoaderCircle, Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { signUpSchema, type SignUpInput } from '@/features/auth/authValidator'

import { FieldError } from './components/FieldError'
import { PasswordInput } from './components/PasswordInput'
import { GoogleAuthOption } from './components/GoogleAuthOption'
import {
    signUpEmailIcon,
    signUpEmailInput,
    signUpRoot,
    signUpSuccessMessage,
    signUpSwitchModeTrigger,
} from './style/signup.style'
import { Mode } from './AuthScreen'
import { useRegister } from '@/lib/api/auth/authQuery'

export function SignUpForm({ onChangeModeAction }: { onChangeModeAction: () => void }) {
    const { mutate: register, isPending } = useRegister()
    const form = useForm<SignUpInput>({
        resolver: zodResolver(signUpSchema),
        defaultValues: { UserName: '', Password: '', confirmPassword: '' },
    })

    const handleSubmit = (values: SignUpInput) => {
        register(values)
    }

    return (
        <div className={signUpRoot}>
            <form
                className="mt-6 space-y-4"
                onSubmit={form.handleSubmit((values) => handleSubmit(values))}
                noValidate
            >
                <div>
                    <Label htmlFor="signup-UserName">Tên đăng nhập</Label>
                    <div className="relative mt-2">
                        <Mail className={signUpEmailIcon} />
                        <Input
                            id="signup-userName"
                            type="UserName"
                            autoComplete="UserName"
                            placeholder="hellokitty"
                            aria-invalid={Boolean(form.formState.errors.UserName)}
                            className={signUpEmailInput}
                            {...form.register('UserName')}
                        />
                    </div>
                    <FieldError message={form.formState.errors.UserName?.message} />
                </div>
                <div>
                    <Label htmlFor="signup-Email">Email</Label>
                    <div className="relative mt-2">
                        <Mail className={signUpEmailIcon} />
                        <Input
                            id="signup-Email"
                            type="email"
                            autoComplete="Email"
                            placeholder="example@email.com"
                            aria-invalid={Boolean(form.formState.errors.Email)}
                            className={signUpEmailInput}
                            {...form.register('Email')}
                        />
                    </div>
                    <FieldError message={form.formState.errors.Email?.message} />
                </div>
                <div>
                    <Label htmlFor="signup-password">Mật khẩu</Label>
                    <div className="mt-2">
                        <PasswordInput
                            id="signup-password"
                            autoComplete="new-password"
                            placeholder="Tối thiểu 8 ký tự"
                            hasError={Boolean(form.formState.errors.Password)}
                            {...form.register('Password')}
                        />
                        <FieldError message={form.formState.errors.Password?.message} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="signup-confirm">Xác nhận mật khẩu</Label>
                    <div className="mt-2">
                        <PasswordInput
                            id="signup-confirm"
                            autoComplete="new-password"
                            placeholder="Nhập lại mật khẩu"
                            hasError={Boolean(form.formState.errors.confirmPassword)}
                            {...form.register('confirmPassword')}
                        />
                        <FieldError message={form.formState.errors.confirmPassword?.message} />
                    </div>
                </div>
                <p className="text-right text-sm text-muted-foreground">
                    Đã có tài khoản?{' '}
                    <button
                        type="button"
                        onClick={onChangeModeAction}
                        className={signUpSwitchModeTrigger}
                    >
                        Đăng nhập
                    </button>
                </p>
                <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full rounded-md"
                    disabled={isPending}
                >
                    {isPending && <LoaderCircle className="animate-spin" />} Đăng ký
                </Button>
                {false ? (
                    <p role="status" className={signUpSuccessMessage}>
                        <CheckCircle2 className="size-4" />
                        'Đăng ký thành công'
                    </p>
                ) : null}
                <GoogleAuthOption mode={Mode.SIGN_UP} />
            </form>
        </div>
    )
}
