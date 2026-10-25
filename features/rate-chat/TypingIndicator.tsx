'use client'

/**
 * TypingIndicator — bubble "AI đang trả lời" hiển thị trong lúc SSE đang stream
 * mà chưa nhận được chunk text đầu tiên từ BE.
 *
 * - Dùng đúng bubble/message primitives của project để đồng nhất style với
 *   message của assistant (variant `muted` để có nền như một bubble chat).
 * - Tự cuộn xuống cuối khi người dùng đang ở đáy danh sách, để indicator
 *   luôn nằm trong khung nhìn.
 */

import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageContent } from '@/components/ui/message'
import {
    MessageScrollerItem,
    useMessageScroller,
    useMessageScrollerScrollable,
} from '@/components/ui/message-scroller'
import { cn } from '@/lib/utils'

const DOTS = [0, 1, 2]
const DOT_DELAY_STEP_MS = 160

const MotionMessageScrollerItem = motion.create(MessageScrollerItem)

interface TypingIndicatorProps {
    className?: string
}

export function TypingIndicator({ className }: TypingIndicatorProps) {
    const shouldReduceMotion = useReducedMotion()
    const { scrollToEnd } = useMessageScroller()
    const { end } = useMessageScrollerScrollable()

    // `end === false` nghĩa là nội dung đã tới đáy → người dùng đang ở đáy danh sách.
    // Nếu người dùng đang đọc lịch sử ở giữa danh sách thì không cướp scroll.
    const hasScrolledRef = useRef(false)

    useEffect(() => {
        if (hasScrolledRef.current) return
        if (end) return

        hasScrolledRef.current = true
        scrollToEnd({ behavior: 'smooth' })
    }, [end, scrollToEnd])

    return (
        <MotionMessageScrollerItem
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
        >
            <Message align="start" className={cn(className)}>
                <MessageContent>
                    <Bubble variant="muted">
                        <BubbleContent
                            role="status"
                            aria-label="AI đang trả lời"
                            className="flex items-center gap-1"
                        >
                            {DOTS.map((index) => (
                                <span
                                    key={index}
                                    aria-hidden="true"
                                    className="size-1.5 rounded-full bg-muted-foreground motion-safe:animate-bounce"
                                    style={{ animationDelay: `${index * DOT_DELAY_STEP_MS}ms` }}
                                />
                            ))}
                        </BubbleContent>
                    </Bubble>
                </MessageContent>
            </Message>
        </MotionMessageScrollerItem>
    )
}

export { TypingIndicator as default }
