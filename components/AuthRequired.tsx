import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'

interface AuthRequiredProps {
    children: (handleClick: () => void) => React.ReactNode
    onAction: () => void
}
export default function AuthRequired({ children, onAction }: AuthRequiredProps) {
    const profile = useProfileStore((state) => state.profile)
    const router = useRouter()
    const handleClick = () => {
        if (!profile) {
            const redirecturl = window.location.pathname
            router.push(`/auth?redirectUrl=${encodeURIComponent(redirecturl)}`)
            return
        }
        onAction()
    }
    return <>{children(handleClick)}</>
}
