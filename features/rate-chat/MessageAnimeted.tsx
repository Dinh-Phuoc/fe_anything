'use client'

import * as React from 'react'
import { BrainIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { MESSAGE_ANIMATIONS, MessageAnimationPreset } from '@/lib/utils/msg-animations'
import { MessageScrollerItem } from '@/components/ui/message-scroller'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageContent } from '@/components/ui/message'
import { ChatMessageRole } from '@/lib/api/ai-chat/aiChatInterface'
import { FiRotateCcw } from 'react-icons/fi'
import { cn } from 'cn'
type MessageAnimatedPart = {
    content?: unknown
    type: string
    text?: unknown
}

type MessageAnimatedMessage = {
    id: string
    role: ChatMessageRole
    text?: string
    parts?: ReadonlyArray<MessageAnimatedPart>
}

const MotionMessageScrollerItem = motion.create(MessageScrollerItem)

function MessageAnimated({
    message,
    errorMessage,
    animationPreset = MESSAGE_ANIMATIONS['slide-up'],
    assistantVariant = 'ghost',
    scrollAnchor,
    userVariant = 'muted',
    onRetry,
    ...props
}: Omit<
    React.ComponentProps<typeof MotionMessageScrollerItem> & {
        errorMessage?: boolean
        onRetry?: (messageText: string) => void
    },
    'animate' | 'children' | 'exit' | 'initial' | 'messageId' | 'variants'
> & {
    animationPreset?: MessageAnimationPreset
    assistantVariant?: React.ComponentProps<typeof Bubble>['variant']
    message: MessageAnimatedMessage
    userVariant?: React.ComponentProps<typeof Bubble>['variant']
}) {
    const shouldReduceMotion = useReducedMotion()
    const isUserMessage = message.role === ChatMessageRole.User

    if (isUserMessage) {
        return (
            <MotionMessageScrollerItem
                messageId={message.id}
                scrollAnchor={scrollAnchor ?? true}
                variants={animationPreset.variants}
                initial={shouldReduceMotion ? false : 'initial'}
                animate="animate"
                exit={shouldReduceMotion ? undefined : 'exit'}
                {...props}
            >
                <MessageAnimatedRow
                    errorMessage={errorMessage}
                    message={message}
                    assistantVariant={assistantVariant}
                    userVariant={userVariant}
                    onRetry={onRetry}
                />
            </MotionMessageScrollerItem>
        )
    }

    return (
        <MotionMessageScrollerItem
            messageId={message.id}
            scrollAnchor={scrollAnchor}
            initial={false}
            {...props}
        >
            <MessageAnimatedRow
                message={message}
                assistantVariant={assistantVariant}
                userVariant={userVariant}
            />
        </MotionMessageScrollerItem>
    )
}

function MessageAnimatedRow({
    errorMessage,
    onRetry,
    message,
    assistantVariant,
    userVariant,
}: {
    errorMessage?: boolean
    onRetry?: (messageText: string) => void
    assistantVariant: React.ComponentProps<typeof Bubble>['variant']
    message: MessageAnimatedMessage
    userVariant: React.ComponentProps<typeof Bubble>['variant']
}) {
    const isUserMessage = message.role === ChatMessageRole.User
    const parts = getMessageAnimatedContentParts(message)

    const handleRetry = (messageText: string) => {
        onRetry?.(messageText)
    }

    return (
        <>
            <Message align={isUserMessage ? 'end' : 'start'}>
                <MessageContent>
                    {parts.map((part) => {
                        if (part.type === 'reasoning') {
                            return (
                                <div
                                    key={part.key}
                                    className="w-full border-l-2 border-muted-foreground/30 pl-3 text-muted-foreground"
                                >
                                    <div className="mb-1 flex items-center gap-1.5 text-xs font-medium">
                                        <BrainIcon className="size-3.5" />
                                        Reasoning
                                    </div>
                                    <div className="space-y-1.5 text-sm">
                                        <ReactMarkdown
                                            components={{
                                                a: ({ href, children }) => (
                                                    <a
                                                        href={href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-medium text-primary underline underline-offset-4 hover:opacity-80 transition-opacity"
                                                    >
                                                        {children}
                                                    </a>
                                                ),
                                            }}
                                            remarkPlugins={[remarkGfm]}
                                        >
                                            {part.text}
                                        </ReactMarkdown>
                                    </div>
                                </div>
                            )
                        }

                        return (
                            <Bubble
                                key={part.key}
                                variant={isUserMessage ? userVariant : assistantVariant}
                            >
                                <BubbleContent
                                    className={cn(
                                        'space-y-2',
                                        errorMessage &&
                                            !isUserMessage &&
                                            'border-destructive bg-destructive text-destructive',
                                    )}
                                >
                                    <ReactMarkdown
                                        components={{
                                            a: ({ href, children }) => (
                                                <a
                                                    href={href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="font-medium text-primary underline underline-offset-4 hover:opacity-80 transition-opacity"
                                                >
                                                    {children}
                                                </a>
                                            ),
                                        }}
                                        remarkPlugins={[remarkGfm]}
                                    >
                                        {part.text}
                                    </ReactMarkdown>
                                </BubbleContent>
                            </Bubble>
                        )
                    })}
                </MessageContent>
            </Message>
            {errorMessage && isUserMessage && (
                <div className="flex justify-end">
                    <button
                        onClick={() => handleRetry(message.text)}
                        className="text-destructive text-sm mt-2 mr-1 flex justify-end items-center gap-1 cursor-pointer"
                    >
                        <FiRotateCcw /> Thử lại
                    </button>
                </div>
            )}
        </>
    )
}

function getMessageAnimatedContentParts(message: MessageAnimatedMessage) {
    if (message.parts) {
        return message.parts.flatMap((part, index) => {
            const type =
                part.type === 'reasoning' || part.type === 'thinking'
                    ? 'reasoning'
                    : part.type === 'text'
                      ? 'text'
                      : null
            const text =
                typeof part.text === 'string'
                    ? part.text
                    : typeof part.content === 'string'
                      ? part.content
                      : null

            if (!type || text === null) {
                return []
            }

            return [
                {
                    key: `${message.id}-${index}`,
                    text,
                    type,
                },
            ]
        })
    }

    return typeof message.text === 'string'
        ? [{ key: `${message.id}-text`, text: message.text, type: 'text' }]
        : []
}

export { MessageAnimated, type MessageAnimatedMessage }
