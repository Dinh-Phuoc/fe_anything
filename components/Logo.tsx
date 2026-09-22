'use client'
import { useRouter } from 'next/navigation'
import { Button } from './ui/button'
import Image from 'next/image'

interface LogoProps {
    isMinimal?: boolean
    className?: string
}

export default function Logo({ isMinimal = true, className = '' }: LogoProps) {
    const router = useRouter()

    return (
        <Button
            onClick={() => router.push('/')}
            className={`cursor-pointer hover:bg-transparent ${className}`}
            variant="ghost"
        >
            {/* Mobile */}
            {isMinimal && (
                <Image
                    src="/minimal-logo.png"
                    alt="Rate Anything"
                    width={60}
                    height={60}
                    className="h-auto block md:hidden"
                />
            )}
            {/* Desktop */}
            <Image
                src="/logo.png"
                alt="Rate Anything"
                width={250}
                height={37}
                className={`md:block ${isMinimal ? 'hidden' : ''}`}
            />
        </Button>
    )
}
