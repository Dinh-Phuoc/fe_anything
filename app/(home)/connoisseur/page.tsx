'use client'
import useReturnHome from '@/hooks/useReturnHome'

export default function ConnoisseurPage() {
    const returnHome = useReturnHome()

    return returnHome()
}
