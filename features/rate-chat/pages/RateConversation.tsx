import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useGetMessages } from '@/lib/api/ai-chat/aiChatQuery'
import { PlusIcon } from 'lucide-react'
import { useConversationStorage } from '../hooks/useConversationStorage'
import useClientQuery from '@/hooks/useClientQuery'
import Logo from '@/components/Logo'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Truncate } from '@apollosuny/react-truncate'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import dayjs from 'dayjs'
import { useRouter } from 'next/navigation'

export function RateConversation() {
    const { conversationId: selectedConversationId } = useConversationStorage()
    const router = useRouter()

    const { clientQuery } = useClientQuery({
        query: { conversationId: selectedConversationId },
        pageSize: 1,
    })

    const { data: messagesPages, isLoading: isMessagesLoading } = useGetMessages({
        clientQuery,
        enabled: !!selectedConversationId && clientQuery.query !== '',
    })

    if (isMessagesLoading) {
        return (
            <div className="flex items-center justify-center h-full bg-white">
                <Logo />
            </div>
        )
    }

    const newestMessage = messagesPages?.pages.flatMap((page) => page.data)

    const handleRateConversation = () => {
        console.log('rate conversation')
    }

    const handleSelectConversation = (conversationId: string) => {
        router.push(`/inbox/${conversationId}`)
    }

    return (
        <>
            {newestMessage?.length === 0 ? (
                <div className="flex w-full h-full bg-white flex-col items-center justify-center">
                    <DotLottieReact
                        src="/dynamic/welcome.lottie"
                        loop
                        autoplay
                        className="h-[50%]"
                    />

                    <Button className="p-5 -mt-5">
                        <PlusIcon className="size-4" /> Chat với AI
                    </Button>
                </div>
            ) : (
                <Card className="flex flex-col rounded-none w-full h-full">
                    <CardHeader>
                        <CardTitle className="font-bold">Trò chuyện</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4 w-full px-0">
                        <div
                            onClick={() => handleSelectConversation('ai')}
                            className="flex items-center gap-2 w-full hover:bg-muted p-2 rounded-md cursor-pointer"
                        >
                            <Avatar className="size-12 p-1">
                                <AvatarImage src="/minimal-logo.png" className="object-contain" />
                                <AvatarFallback>AI</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col gap-1 w-full">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm">Rate AI</p>
                                    <span className="text-xs text-muted-foreground">
                                        {getTimeAgo(dayjs(newestMessage?.[0].createdAt))}
                                    </span>
                                </div>
                                <Truncate lines={1} className="text-xs text-muted-foreground">
                                    {newestMessage?.[0].content}
                                </Truncate>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </>
    )
}
