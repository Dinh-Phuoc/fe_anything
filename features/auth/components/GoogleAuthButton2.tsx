import { GoogleOAuthProvider, useGoogleLogin as useGoogleOAuthLogin } from '@react-oauth/google'
import { useGoogleLogin } from '@/lib/api/auth/authQuery'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import { useLoginSuccess } from '../hooks/useLoginSuccess'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Mode } from '../AuthScreen'
import { FaGoogle } from 'react-icons/fa'
import { config } from '@/configurations/config'

interface GoogleAuthButtonProps {
    isProcessing: boolean
    mode: Mode
}

export function GoogleAuthButton2({ isProcessing, mode }: GoogleAuthButtonProps) {
    return (
        <GoogleOAuthProvider clientId={config.GOOGLE_CLIENT_ID as string}>
            <GoogleAuthButton isProcessing={isProcessing} mode={mode} />
        </GoogleOAuthProvider>
    )
}

function GoogleAuthButton({ isProcessing, mode }: GoogleAuthButtonProps) {
    const { mutate: googleLogin, isPending } = useGoogleLogin()
    const onLoginSuccess = useLoginSuccess()

    const [googleAvailable, setGoogleAvailable] = useState(true)
    const googleContainerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const container = googleContainerRef.current

        if (!container) {
            setGoogleAvailable(false)
            return
        }

        const observer = new MutationObserver(() => {
            if (container.children.length > 0) {
                setGoogleAvailable(true)
                observer.disconnect()
            }
        })

        observer.observe(container, {
            childList: true,
            subtree: true,
        })

        return () => observer.disconnect()
    }, [])

    const login = useGoogleOAuthLogin({
        flow: 'auth-code',
        onSuccess: async ({ code }) => {
            googleLogin(
                { Code: code },
                {
                    onSuccess: (response) => onLoginSuccess(response),
                    onError: () => {
                        handleError(
                            'Không thể đăng nhập bằng Google. Vui lòng thử lại sau hoặc đăng nhập bằng phương thức khác.',
                        )
                    },
                },
            )
        },
        onError: () => {
            toast.add({
                title: 'Không thể đăng nhập bằng Google. Vui lòng thử lại sau.',
                type: 'error',
            })
        },
    })

    const handleError = (message?: string) => {
        toast.add({
            title: message || 'Không thể đăng nhập bằng Google. Vui lòng thử lại sau.',
            type: 'error',
        })
    }

    if (!googleAvailable) return null

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                hoặc
            </div>
            <div
                className={cn((isProcessing || isPending) && 'pointer-events-none opacity-50')}
                ref={googleContainerRef}
            >
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="w-full h-12"
                    disabled={isProcessing || isPending}
                    onClick={() => login()}
                >
                    <FaGoogle />
                    {mode === Mode.SIGN_IN ? 'Đăng nhập bằng Google' : 'Đăng ký bằng Google'}
                </Button>
            </div>
        </div>
    )
}
