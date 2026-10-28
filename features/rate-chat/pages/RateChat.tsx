'use client'

/**
 * RateChat — Panel chat AI ở cột phải của Home
 *
 * Flow UX:
 *  1. Mount: đọc `conversationId` từ localStorage (nếu có) → tự load messages của
 *     conversation đó. Nếu không có → hiển thị trống.
 *  2. Click 1 conversation trong dropdown → set state + ghi localStorage.
 *  3. Gửi tin nhắn qua POST /ai/chat-stream (SSE) — nếu chưa chọn conversation
 *     thì gửi conversationId = null, BE tự tạo conversation mới rồi stream về
 *     `done`. Sau done, FE refetch list + tự select conversation vừa được BE tạo
 *     + ghi localStorage.
 *  4. User có thể tự chọn conversation khác trong dropdown để chuyển hội thoại.
 *
 * Lưu ý: BE (LlmService.RespondStreamAsync) đã xử lý:
 *   - conversationId null → tạo conversation mới với title "New Conversation"
 *   - conversationId hợp lệ → dùng conversation đó
 *   - Stream kết thúc bằng `done` event có responseId.
 */

import { useState, useMemo, useEffect, Fragment } from 'react'
import { toast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/spinner'
import {
    MessageCircleDashedIcon,
    AlertTriangleIcon,
    MessagesSquareIcon,
    CheckIcon,
    LucideChevronLeft,
} from 'lucide-react'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { MESSAGE_ANIMATIONS, MessageAnimationId } from '@/lib/utils/msg-animations'
import { InputMessage } from '../InputMessage'

import { useGetConversations, useGetMessages } from '@/lib/api/ai-chat/aiChatQuery'
import { AiMessageItem, ChatMessageRole } from '@/lib/api/ai-chat/aiChatInterface'
import { useSseChat } from '@/features/rate-chat/hooks/useSseChat'
import useClientQuery from '@/hooks/useClientQuery'
import { useConversationStorage } from '@/features/rate-chat/hooks/useConversationStorage'
import { FaPlus } from 'react-icons/fa'
import { MessageAnimated } from '../MessageAnimeted'
import { TypingIndicator } from '../TypingIndicator'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { StartRateStep } from '@/interfaces/tourContext'
import { Skeleton } from '@/components/ui/skeleton'

interface ChatMessageDisplay {
    id: string
    role: ChatMessageRole
    text: string
    isStreaming?: boolean
}

const MAX_MESSAGES_PER_CONVERSATION = 10

interface RateChatProps {
    isMobile?: boolean
}
export function RateChat({ isMobile = false }: RateChatProps) {
    const router = useRouter()
    // 1. Conversation đang chọn — đồng bộ với localStorage (xem useConversationStorage)
    const { conversationId: selectedConversationId, setConversationId: setSelectedConversationId } =
        useConversationStorage()

    // 2. Lưu previousResponseId để gửi kèm cho BE trong các turn tiếp theo
    const [previousResponseId, setPreviousResponseId] = useState<string | null>(null)

    // 3. Messages đang hiển thị — kết hợp history (từ BE) + message đang stream
    const [streamedMessages, setStreamedMessages] = useState<ChatMessageDisplay[]>([])

    // 4. Đang chờ tool_calls (giữa text và done) — dùng để hiển thị indicator
    const [pendingToolCalls, setPendingToolCalls] = useState<
        Array<{ callId: string; functionName: string }>
    >([])

    // 5. State cho giới hạn tin nhắn
    const [isMessageLimitReached, setIsMessageLimitReached] = useState(false)

    // 6. State animation
    const [presetId] = useState<MessageAnimationId>('fade')
    const preset = MESSAGE_ANIMATIONS[presetId]

    // ===== Fetch conversations =====
    const {
        data: conversationsResponse,
        isLoading: isConversationsLoading,
        isError: isConversationsError,
        refetch: refetchConversations,
    } = useGetConversations({
        pageSize: 20,
        currentPage: 1,
    })

    const { clientQuery } = useClientQuery({
        query: { conversationId: selectedConversationId },
        pageSize: 30,
    })

    const {
        data: messagesPages,
        isLoading: isMessagesLoading,
        fetchNextPage: fetchNextMessagesPage,
        hasNextPage: hasNextMessagesPage,
        isFetchingNextPage: isFetchingNextMessagesPage,
        refetch: refetchMessages,
    } = useGetMessages({
        clientQuery,
        enabled: !!selectedConversationId && clientQuery.query !== '',
    })

    // Map messages từ BE (mới nhất trước) → sắp xếp hiển thị tăng dần theo createdAt
    const historyMessages: ChatMessageDisplay[] = useMemo(() => {
        if (!messagesPages) return []
        const flat = messagesPages.pages.flatMap((p) => p.data)
        // BE trả DESC theo cursor; ta đảo để render đúng thứ tự chat
        const sorted = [...flat].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        )
        return sorted.map((m: AiMessageItem) => ({
            id: m.id,
            role:
                m.role === ChatMessageRole.User ? ChatMessageRole.User : ChatMessageRole.Assistant,
            text: m.content,
        }))
    }, [messagesPages])

    // Hiển thị = history + streamed (streamed luôn ở cuối)
    const displayMessages: ChatMessageDisplay[] = useMemo(
        () => [...historyMessages, ...streamedMessages],
        [historyMessages, streamedMessages],
    )

    // Reset stream state khi đổi conversation
    useEffect(() => {
        setStreamedMessages([])
        setPreviousResponseId(null)
        setPendingToolCalls([])
        setIsMessageLimitReached(false)
    }, [selectedConversationId])

    // ===== SSE stream =====
    const { send: sendStream, status: streamStatus } = useSseChat({
        onText: (chunk) => {
            setStreamedMessages((prev) => {
                // Append text vào message assistant cuối cùng (nếu đã có)
                if (prev.length > 0 && prev[prev.length - 1].role === ChatMessageRole.Assistant) {
                    const updated = [...prev]
                    const lastIndex = updated.length - 1
                    updated[lastIndex] = {
                        ...updated[lastIndex],
                        text: updated[lastIndex].text + chunk,
                        isStreaming: true,
                    }
                    return updated
                }
                // Nếu chưa có, tạo message assistant mới
                return [
                    ...prev,
                    {
                        id: `streaming-${Date.now()}`,
                        role: ChatMessageRole.Assistant,
                        text: chunk,
                        isStreaming: true,
                    },
                ]
            })
        },
        onToolCalls: (calls) => {
            setPendingToolCalls(calls)
        },
        onDone: async (responseId) => {
            setPendingToolCalls([])
            setPreviousResponseId(responseId)

            const conversationsResult = await refetchConversations()
            const latestList = conversationsResult.data?.data ?? []

            // Conversation mới vừa được backend tạo
            if (!selectedConversationId && latestList.length > 0) {
                const newConversationId = latestList[0].id

                setSelectedConversationId(newConversationId)

                // Không clear streamedMessages ở đây.
                // History query mới sẽ thay thế stream sau khi load.
                return
            }

            // Conversation đã tồn tại
            await refetchMessages()

            setStreamedMessages([])
        },
        onError: (message) => {
            // Check nếu là lỗi giới hạn tin nhắn
            if (
                message.includes('giới hạn 50 tin nhắn') ||
                message.includes('tạo cuộc trò chuyện mới')
            ) {
                setIsMessageLimitReached(true)
                toast.add({
                    title: 'Đã đạt giới hạn',
                    description: message,
                    type: 'warning',
                })
            } else {
                toast.add({
                    title: 'Lỗi AI',
                    description: message,
                    type: 'error',
                })
            }
            setStreamedMessages([])
            setPendingToolCalls([])
        },
    })

    const isStreaming = streamStatus === 'streaming'

    /**
     * AI đã bắt đầu trả text chưa?
     * - Chưa → hiển thị Typing Indicator (bubble "AI đang trả lời").
     * - Rồi → bubble assistant đang stream đã đủ để thay thế indicator.
     */
    const hasAssistantText = useMemo(
        () =>
            streamedMessages.some(
                (m) => m.role === ChatMessageRole.Assistant && m.text.trim().length > 0,
            ),
        [streamedMessages],
    )

    /**
     * Chỉ hiện indicator khi đang streaming mà chưa có nội dung nào từ assistant.
     * Khi đang chờ tool_calls thì indicator "Đang xử lý ... thao tác" đã đủ thông tin,
     * nên không hiện cả hai cùng lúc.
     */
    const showTypingIndicator = isStreaming && !hasAssistantText && pendingToolCalls.length === 0

    // ===== Handlers =====
    const handleSend = (text: string) => {
        // Append user message ngay để UX phản hồi tức thì
        const userMessage: ChatMessageDisplay = {
            id: `user-${Date.now()}`,
            role: ChatMessageRole.User,
            text,
        }
        setStreamedMessages((prev) => [...prev, userMessage])
        setPendingToolCalls([])

        // Gọi SSE stream — nếu chưa có conversation, BE tự tạo mới.
        sendStream({
            previousResponseId,
            conversationId: selectedConversationId,
            message: text,
            isRetry: false,
        })
    }

    const handleRetry = (messageText: string) => {
        sendStream({
            previousResponseId,
            conversationId: selectedConversationId,
            message: messageText,
            isRetry: true,
        })
    }

    const handleSelectConversation = (conversationId: string | null) => {
        setSelectedConversationId(conversationId)
        setIsMessageLimitReached(false)
    }

    const handleCreateNewConversation = () => {
        setSelectedConversationId(null)
        setIsMessageLimitReached(false)
    }

    const conversations = conversationsResponse?.data ?? []
    const activeConversation = conversations.find((c) => c.id === selectedConversationId)

    // Check giới hạn tin nhắn khi load xong messages
    useEffect(() => {
        if (messagesPages && messagesPages.pages.length > 0) {
            if (
                activeConversation?.messageCount &&
                activeConversation.messageCount >= MAX_MESSAGES_PER_CONVERSATION
            ) {
                setIsMessageLimitReached(true)
            }
        }
    }, [messagesPages, activeConversation?.messageCount])

    return (
        <div className={cn('flex flex-col gap-4 w-full', !isMobile && 'sticky top-18')}>
            {/* ===== Card chính: khung chat ===== */}
            <Card
                className={cn(
                    'pb-3 pt-1 mx-auto h-140 w-full gap-0 max-h-120',
                    isMobile && 'rounded-none max-h-full h-[100dvh]',
                )}
                data-tour-step-id={StartRateStep.STEP_1}
            >
                <CardHeader
                    className={cn(
                        'border-b flex items-center justify-between px-4',
                        !isMobile && 'justify-end',
                    )}
                    style={{ paddingBlock: '8px' }}
                >
                    {isMobile && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-0"
                            onClick={() => router.back()}
                        >
                            <LucideChevronLeft className="size-7" />
                        </Button>
                    )}
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2 text-sm font-medium text-foreground hover:bg-muted gap-1.5"
                                />
                            }
                        >
                            <FaPlus className="size-3" /> <span>Đoạn chat mới</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            side="bottom"
                            align="start"
                            sideOffset={6}
                            className="w-72"
                        >
                            <DropdownMenuGroup>
                                <DropdownMenuLabel className="flex items-center justify-between">
                                    <span>Hội thoại của bạn</span>
                                    {conversations.length > 0 && (
                                        <span className="text-xs font-normal text-muted-foreground">
                                            {conversations.length} cuộc
                                        </span>
                                    )}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                {isConversationsLoading ? (
                                    <div className="flex items-center justify-center py-4 text-xs text-muted-foreground gap-2">
                                        <Spinner className="size-3" />
                                        <span>Đang tải...</span>
                                    </div>
                                ) : isConversationsError ? (
                                    <div className="flex flex-col items-center gap-1 py-3 px-2 text-xs text-destructive">
                                        <div className="flex items-center gap-2">
                                            <AlertTriangleIcon className="size-3" />
                                            <span>Không tải được danh sách</span>
                                        </div>
                                        <button
                                            className="underline"
                                            onClick={(e) => {
                                                e.preventDefault()
                                                refetchConversations()
                                            }}
                                        >
                                            Thử lại
                                        </button>
                                    </div>
                                ) : conversations.length === 0 ? (
                                    <div className="text-xs text-muted-foreground text-center py-3 px-2">
                                        Chưa có hội thoại nào. Gửi tin nhắn để bắt đầu.
                                    </div>
                                ) : (
                                    <div className="max-h-80 overflow-y-auto">
                                        {conversations.map((c) => {
                                            const isActive = c.id === selectedConversationId
                                            return (
                                                <DropdownMenuItem
                                                    key={c.id}
                                                    onClick={() => handleSelectConversation(c.id)}
                                                    className="cursor-pointer"
                                                >
                                                    <span className="truncate flex-1">
                                                        {c.title ?? 'Hội thoại'}
                                                    </span>
                                                    {isActive && (
                                                        <CheckIcon className="size-3.5 text-primary" />
                                                    )}
                                                </DropdownMenuItem>
                                            )
                                        })}
                                    </div>
                                )}

                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => handleSelectConversation(null)}
                                    className="cursor-pointer"
                                >
                                    <MessagesSquareIcon className="size-3.5" />
                                    <span>Bắt đầu hội thoại mới</span>
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </CardHeader>
                <CardContent className="min-h-0 flex-1 overflow-hidden p-0">
                    {isMessagesLoading ? (
                        <div className="flex flex-col gap-2 p-4">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Fragment key={index}>
                                    <Skeleton
                                        className={cn(
                                            'w-[80%]',
                                            index % 2 === 0 ? 'self-start h-18' : 'self-end h-9',
                                        )}
                                    />
                                </Fragment>
                            ))}
                        </div>
                    ) : displayMessages.length === 0 ? (
                        <Empty className="h-full">
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <MessageCircleDashedIcon className="size-10" />
                                </EmptyMedia>
                                <EmptyTitle>Bắt đầu hội thoại mới</EmptyTitle>
                                <EmptyDescription>
                                    Tạo bài đánh giá của bạn cùng Rate Assistant.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <MessageScrollerProvider>
                            <MessageScroller>
                                <MessageScrollerViewport>
                                    <MessageScrollerContent
                                        aria-busy={isStreaming}
                                        className="p-(--card-spacing)"
                                    >
                                        {/* {hasNextMessagesPage && (
                                            <div className="flex justify-center pt-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => fetchNextMessagesPage()}
                                                    disabled={isFetchingNextMessagesPage}
                                                >
                                                    {isFetchingNextMessagesPage
                                                        ? 'Đang tải...'
                                                        : 'Tải thêm tin nhắn cũ'}
                                                </Button>
                                            </div>
                                        )} */}

                                        {displayMessages.map((message, index) => {
                                            const isErrorMessage =
                                                index === displayMessages.length - 1 &&
                                                message.role === ChatMessageRole.User &&
                                                !isStreaming

                                            return (
                                                <MessageAnimated
                                                    key={message.id}
                                                    message={{
                                                        id: message.id,
                                                        role: message.role,
                                                        text: message.text,
                                                    }}
                                                    errorMessage={isErrorMessage}
                                                    animationPreset={preset}
                                                    userVariant="muted"
                                                    assistantVariant="ghost"
                                                    onRetry={handleRetry}
                                                />
                                            )
                                        })}

                                        {showTypingIndicator && <TypingIndicator />}

                                        {pendingToolCalls.length > 0 && (
                                            <div className="text-xs text-muted-foreground flex items-center gap-2 px-1">
                                                <Spinner className="size-3" />
                                                <span>
                                                    Đang xử lý {pendingToolCalls.length} thao tác:{' '}
                                                    {pendingToolCalls
                                                        .map((c) => c.functionName)
                                                        .join(', ')}
                                                </span>
                                            </div>
                                        )}
                                    </MessageScrollerContent>
                                </MessageScrollerViewport>
                                <MessageScrollerButton />
                            </MessageScroller>
                        </MessageScrollerProvider>
                    )}
                </CardContent>

                {/* Thông báo giới hạn tin nhắn */}
                {isMessageLimitReached && (
                    <div className="px-3 py-2 border-t bg-muted/50">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs text-muted-foreground">
                                Cuộc trò chuyện đã đạt giới hạn.
                            </p>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={handleCreateNewConversation}
                            >
                                <FaPlus className="size-3 mr-1" />
                                Tạo mới
                            </Button>
                        </div>
                    </div>
                )}

                <div className="px-2">
                    <InputMessage
                        onSend={handleSend}
                        disabled={isStreaming || isMessageLimitReached}
                        placeholder="Ask anything"
                    />
                </div>
            </Card>
        </div>
    )
}
