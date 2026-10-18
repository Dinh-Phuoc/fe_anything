'use client'
import { useRouter } from 'next/navigation'
import { useCallback } from 'react'

export default function useReturnHome() {
    const router = useRouter()
    const returnHome = useCallback(() => {
        router.push('/')
    }, [router])

    return returnHome
}
