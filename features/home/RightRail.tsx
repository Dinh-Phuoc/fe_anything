'use client'

import * as React from 'react'
import { useChat } from '@ai-sdk/react'
import { MessageCircleDashedIcon } from 'lucide-react'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
} from '@/components/ui/message-scroller'

import { createChat } from '@shadcn/helpers/ai-sdk'
import { MESSAGE_ANIMATIONS, MessageAnimationId } from '@/lib/utils/msg-animations'
import { MessageAnimated } from '@/components/ui/message-animeted'
import { InputMessage } from './InputMessage'
import Logo from '@/components/Logo'

const chat = createChat()
    // Conversation 1
    .user(
        'Tôi vừa đi đặt một đơn Grab và có trải nghiệm khá tệ, có thể giúp tôi tạo bài đánh giá được không?',
    )
    .sleep(1000)
    .assistant(
        'Ồ, vậy thì bạn cho tôi thêm một chút thông tin nhé. Ví dụ như bạn đặt món gì, thời gian giao hàng, chất lượng món ăn và điều gì khiến bạn không hài lòng. Nếu có hình ảnh thì bạn cũng có thể gửi cho tôi.',
    )

    // Conversation 2
    .sleep(800)
    .user(
        'Tôi đặt một quán burger trên GrabFood. Đồ ăn đến khá nhanh, khoảng 25 phút, nhưng burger bị nguội và phần khoai hơi mềm.',
    )
    .sleep(1000)
    .assistant(
        'Tôi hiểu rồi. Dựa trên trải nghiệm này, chúng ta có thể đánh giá khoảng 3/5. Điểm cộng là giao hàng nhanh, nhưng chất lượng món ăn khi nhận chưa tốt. Bạn có muốn tôi viết nội dung đánh giá theo kiểu ngắn gọn, khách quan không?',
    )

    // Conversation 3
    .sleep(1200)
    .user(
        'Được. Tôi muốn nội dung đánh giá nghe tự nhiên một chút, giống như người dùng bình thường viết chứ không quá máy móc.',
    )
    .sleep(1000)
    .assistant(
        'Được nhé. Tôi sẽ viết theo hướng tự nhiên và cân bằng: ghi nhận điểm tốt về thời gian giao hàng, đồng thời đề cập việc burger và khoai không còn giữ được chất lượng khi đến nơi.',
    )

    // Conversation 4
    .sleep(900)
    .user(
        'Bạn thử viết luôn cho tôi xem. Tiêu đề khoảng một câu ngắn thôi và nội dung không quá dài.',
    )
    .sleep(1200)
    .assistant(
        'Gợi ý cho bạn:\n\n**Burger ngon nhưng giao đến hơi nguội**\n\nMình đặt burger và khoai qua GrabFood, thời gian giao khá nhanh, khoảng 25 phút. Tuy nhiên lúc nhận thì burger đã hơi nguội và khoai cũng khá mềm. Nếu quán cải thiện phần đóng gói để giữ nhiệt tốt hơn thì trải nghiệm sẽ ổn hơn nhiều.',
    )
    .sleep(1000)
    .user('Khá ổn. Nếu tôi muốn thêm một hình ảnh vào bài đánh giá thì có thể làm được không?')
    .sleep(1000)
    .assistant(
        'Có. Bạn có thể gửi hình ảnh món ăn cho tôi. Tôi có thể dựa vào hình ảnh cùng với trải nghiệm bạn cung cấp để hỗ trợ hoàn thiện bài đánh giá. Sau khi bạn xác nhận nội dung, bài đánh giá mới nên được tạo và đăng lên Rate Anything.',
    )

const initialMessages = chat.get(0)
const transport = chat.transport({ delayMs: 15 })

export function RightRail() {
    const { messages, sendMessage, setMessages, status } = useChat({
        messages: initialMessages,
        transport,
    })
    const [presetId, setPresetId] = React.useState<MessageAnimationId>('fade')
    const nextMessage = chat.next(messages)
    const isBusy = status === 'submitted' || status === 'streaming'
    const preset = MESSAGE_ANIMATIONS[presetId as MessageAnimationId]

    return (
        <div className="flex flex-col gap-4 w-full hidden lg:block sticky top-19">
            <Card className="pb-3 pt-1 mx-auto h-140 w-full gap-0 max-h-120">
                <CardHeader
                    className="border-b flex justify-center"
                    style={{ paddingBottom: '0px' }}
                >
                    <Logo onlyMinimal className="w-13 h-13 p-0" />
                </CardHeader>
                <CardContent className="min-h-0 flex-1 overflow-hidden p-0">
                    {messages.length === 0 ? (
                        <Empty className="h-full">
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <MessageCircleDashedIcon />
                                </EmptyMedia>
                                <EmptyTitle>No Messages Yet</EmptyTitle>
                                <EmptyDescription>
                                    Click the button below to send the first message.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <MessageScrollerProvider>
                            <MessageScroller>
                                <MessageScrollerViewport>
                                    <MessageScrollerContent
                                        aria-busy={isBusy}
                                        className="p-(--card-spacing)"
                                    >
                                        {messages.map((message) => (
                                            <MessageAnimated
                                                key={message.id}
                                                message={message}
                                                animationPreset={preset}
                                                userVariant="muted"
                                                assistantVariant="ghost"
                                            />
                                        ))}
                                    </MessageScrollerContent>
                                </MessageScrollerViewport>
                                <MessageScrollerButton />
                            </MessageScroller>
                        </MessageScrollerProvider>
                    )}
                </CardContent>
                <div className="px-2">
                    <InputMessage
                        onClick={() => {
                            if (!nextMessage || isBusy) {
                                return
                            }

                            void sendMessage(nextMessage)
                        }}
                        disabled={!nextMessage || isBusy}
                    />
                </div>
            </Card>
        </div>
    )
}
