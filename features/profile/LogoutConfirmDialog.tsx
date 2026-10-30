'use client'

import { useRef, useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

interface LogoutConfirmDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: (handlers: {
        onProgress: () => void
        onSuccess: () => void
        onError: () => void
    }) => void
}

export function LogoutConfirmDialog({ open, onOpenChange, onConfirm }: LogoutConfirmDialogProps) {
    const cancelRef = useRef<HTMLButtonElement>(null)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    const handleConfirm = () => {
        onConfirm({
            onProgress: () => setIsLoggingOut(true),
            onSuccess: () => {
                setIsLoggingOut(false)
                onOpenChange(false)
            },
            onError: () => setIsLoggingOut(false),
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md" initialFocus={cancelRef}>
                <DialogHeader>
                    <DialogTitle>Đăng xuất</DialogTitle>
                    <DialogDescription>
                        Bạn có thật sự muốn đăng xuất khỏi tài khoản này không?
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter>
                    <Button
                        ref={cancelRef}
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoggingOut}
                    >
                        Huỷ
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleConfirm}
                        disabled={isLoggingOut}
                    >
                        {isLoggingOut && <Spinner className="size-4" />}
                        {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
