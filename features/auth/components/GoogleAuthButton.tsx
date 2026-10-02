import { CredentialResponse, GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { config } from '@/configurations/config'
import { Mode } from '../AuthScreen'
import { useGoogleLogin } from '@/lib/api/auth/authQuery'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import { useLoginSuccess } from '../hooks/useLoginSuccess'
import { useEffect, useRef, useState } from 'react'

interface GoogleAuthButtonProps {
    mode: Mode
    isProcessing: boolean
}
export function GoogleAuthButton({ mode, isProcessing }: GoogleAuthButtonProps) {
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

    const handleSuccess = (response: CredentialResponse) => {
        googleLogin(
            { IdToken: response.credential as string },
            {
                onSuccess: (response) => onLoginSuccess(response),
                onError: (error) => {
                    handleError(error.response?.data.message)
                },
            },
        )
    }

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
                className={cn(
                    'relative',
                    (isProcessing || isPending) && 'pointer-events-none opacity-50',
                )}
                ref={googleContainerRef}
            >
                <GoogleOAuthProvider clientId={config.GOOGLE_CLIENT_ID as string}>
                    <GoogleLogin
                        onSuccess={handleSuccess}
                        onError={handleError}
                        width="100%"
                        shape="rectangular"
                        theme="outline"
                        text={mode === Mode.SIGN_IN ? 'signin_with' : 'signup_with'}
                        size="large"
                        containerProps={{
                            className: 'google-auth-button',
                        }}
                    />
                </GoogleOAuthProvider>
            </div>
        </div>
    )
}
