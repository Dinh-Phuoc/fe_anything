'use client'
import EmptyData from '@/components/EmptyData'
import { RateChat } from '@/features/rate-chat/pages/RateChat'
import { useParams } from 'next/navigation'

export default function InboxPage() {
    const { conversationId } = useParams()

    if (!conversationId) {
        return <EmptyData description="Cuộc trò chuyện không tồn tại" />
    }

    if (conversationId === 'ai') {
        return <RateChat isMobile />
    }

    return <RateChat />
}
