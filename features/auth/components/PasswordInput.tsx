'use client'

import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'

import { Input } from '@/components/ui/input'

export function PasswordInput({
    id,
    hasError,
    ...props
}: React.ComponentProps<typeof Input> & { hasError?: boolean }) {
    const [visible, setVisible] = useState(false)

    return (
        <div className="relative w-full">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
                id={id}
                type={visible ? 'text' : 'password'}
                aria-invalid={hasError}
                className="h-12 rounded-md bg-transparent pr-12 pl-11"
                {...props}
            />

            <button
                type="button"
                className="absolute top-1/2 right-2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setVisible((value) => !value)}
                aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
        </div>
    )
}
