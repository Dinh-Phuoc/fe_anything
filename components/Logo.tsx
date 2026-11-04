'use client'
import { useRouter } from 'next/navigation'
import { Button } from './ui/button'
import Image from 'next/image'

interface LogoProps {
    className?: string
    isLink?: boolean
}

export default function Logo({ className = '', isLink = true }: LogoProps) {
    const router = useRouter()

    return (
        <Button
            onClick={() => isLink && router.push('/')}
            className={`cursor-pointer hover:bg-transparent ${className}`}
            variant="ghost"
        >
            <Image src="/logo.png" alt="Rate Anything" width={150} height={25} />
        </Button>
    )
}
