import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useMediaQuery } from 'react-responsive'

export function MobileRoute({
    children,
    width = 768,
}: {
    children: React.ReactNode
    width?: number
}) {
    const router = useRouter()
    const isMobile = useMediaQuery({ maxWidth: width })
    useEffect(() => {
        if (!isMobile) {
            router.push('/')
        }
    }, [router])
    return <>{children}</>
}
