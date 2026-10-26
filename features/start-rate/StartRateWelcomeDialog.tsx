'use client'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'

interface StartRateWelcomeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    /** Đồng ý -> chuyển tới /inbox (mobile) hoặc bắt đầu tour RateChat (tablet/desktop). */
    onAgree: () => void
    isPending?: boolean
}

/**
 * StartRateWelcomeDialog — dialog chào mừng hiển thị lần đầu đăng nhập.
 *
 * Nội dung: "Chào mừng bạn đến với Rate Anything, bắt đầu tạo một bài viết
 * bằng cách trò chuyện với A.I ngay thôi!".
 */
export function StartRateWelcomeDialog({
    open,
    onOpenChange,
    onAgree,
    isPending = false,
}: StartRateWelcomeDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold">
                        Chào mừng bạn đến với Rate Anything
                    </DialogTitle>
                    <DialogDescription>
                        Bắt đầu tạo một bài viết bằng cách trò chuyện với A.I ngay thôi!
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-2">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Bỏ qua
                    </Button>
                    <Button type="button" onClick={onAgree} disabled={isPending}>
                        {isPending && <Spinner className="size-4" />}
                        Bắt đầu ngay
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
