'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, User } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { signInSchema, type SignInInput } from '@/features/auth/authValidator'

import 'swiper/css'
import { FieldError } from './components/FieldError'
import { PasswordInput } from './components/PasswordInput'
import { GoogleAuthButton } from './components/GoogleAuthButton'
import {
    inputWrapper,
    signInEmailIcon,
    signInEmailInput,
    signInRoot,
    signInSwitchModeTrigger,
} from './style/signin.style'
import { Mode } from './AuthScreen'

interface SignInFormProps {
    onChangeModeAction: () => void
    onLogin: (values: SignInInput) => void
    isPending: boolean
}
export function SignInForm({ onChangeModeAction, onLogin, isPending }: SignInFormProps) {
    const form = useForm<SignInInput>({
        resolver: zodResolver(signInSchema),
        defaultValues: { UserName: '', Password: '' },
    })

    return (
        <div className={signInRoot}>
            <form
                className="mt-8 space-y-4"
                onSubmit={form.handleSubmit((values) => onLogin(values))}
                noValidate
            >
                <div>
                    <Label htmlFor="signin-email">Tên đăng nhập</Label>
                    <div className={inputWrapper}>
                        <User className={signInEmailIcon} />
                        <Input
                            id="signin-email"
                            type="UserName"
                            autoComplete="UserName"
                            placeholder="you@gmai.com, abc2002"
                            aria-invalid={Boolean(form.formState.errors.UserName)}
                            className={signInEmailInput}
                            {...form.register('UserName')}
                        />
                    </div>
                    <FieldError message={form.formState.errors.UserName?.message} />
                </div>
                <div>
                    <Label htmlFor="signin-password">Mật khẩu</Label>
                    <div className={inputWrapper}>
                        <PasswordInput
                            id="signin-password"
                            autoComplete="current-password"
                            placeholder="Nhập mật khẩu"
                            hasError={Boolean(form.formState.errors.Password)}
                            {...form.register('Password')}
                        />
                    </div>
                    <FieldError message={form.formState.errors.Password?.message} />
                </div>
                <div className="flex justify-between">
                    <p className="text-sm text-muted-foreground">
                        Chưa có tài khoản?{' '}
                        <button
                            type="button"
                            onClick={onChangeModeAction}
                            className={signInSwitchModeTrigger}
                        >
                            Đăng ký
                        </button>
                    </p>
                    <p className="text-sm text-muted-foreground">
                        <button
                            type="button"
                            onClick={onChangeModeAction}
                            className={signInSwitchModeTrigger}
                        >
                            Quên mật khẩu?
                        </button>
                    </p>
                </div>
                <Button type="submit" size="lg" className="h-12 w-full rounded-md" disabled={false}>
                    {isPending && <LoaderCircle className="animate-spin" />} Đăng nhập
                </Button>
                <GoogleAuthButton mode={Mode.SIGN_IN} isProcessing={isPending} />
            </form>
        </div>
    )
}
