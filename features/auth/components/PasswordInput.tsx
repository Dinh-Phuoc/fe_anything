'use client'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function PasswordInput({
    id,
    hasError,
    ...props
}: React.ComponentProps<typeof Input> & { hasError?: boolean }) {
    const [visible, setVisible] = useState(false)
    return (
        <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                id={id}
                type={visible ? 'text' : 'password'}
                aria-invalid={hasError}
                className="h-12 rounded-md bg-transparent pr-11 pl-11"
                {...props}
            />
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-1/2 right-0 -translate-y-1/2"
                onClick={() => setVisible((value) => !value)}
                aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
                {visible ? <EyeOff /> : <Eye />}
            </Button>
        </div>
    )
}
