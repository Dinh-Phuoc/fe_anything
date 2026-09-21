'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle2, LoaderCircle, Mail, User } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { signInSchema, type SignInInput } from '@/features/auth/authValidator'

import 'swiper/css'
import { FieldError } from './components/FieldError'
import { PasswordInput } from './components/PasswordInput'
import { GoogleAuthOption } from './components/GoogleAuthOption'
import {
    inputWrapper,
    signInAgreementNotice,
    signInEmailIcon,
    signInEmailInput,
    signInHeading,
    signInRoot,
    signInSuccessMessage,
    signInSwitchModeTrigger,
} from './style/signin.style'
import { Mode } from './AuthScreen'
import { useLogin } from '@/lib/api/auth/authQuery'
import { toast } from '@/components/ui/toast'
import { useRouter } from 'next/navigation'

export function SignInForm({ onChangeModeAction }: { onChangeModeAction: () => void }) {
    const { mutate: login, isPending } = useLogin()
    const router = useRouter()
    const form = useForm<SignInInput>({
        resolver: zodResolver(signInSchema),
        defaultValues: { UserName: '', Password: '' },
    })

    const handleSubmit = (values: SignInInput) => {
        login(values, {
            onSuccess: (response) => {
                toast.add({
                    description: response.message,
                    type: 'success',
                })
                router.push('/')
            },
            onError: (error) => {
                toast.add({
                    description: error.response?.data.message,
                    type: 'error',
                })
            },
        })
    }

    return (
        <div className={signInRoot}>
            <form
                className="mt-8 space-y-4"
                onSubmit={form.handleSubmit((values) => handleSubmit(values))}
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
                {false ? (
                    <p role="status" className={signInSuccessMessage}>
                        <CheckCircle2 className="size-4" />
                        Đăng nhập thành công
                    </p>
                ) : null}
                <GoogleAuthOption mode={Mode.SIGN_IN} />
            </form>
        </div>
    )
}
