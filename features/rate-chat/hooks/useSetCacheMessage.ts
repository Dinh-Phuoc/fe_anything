import { AiMessageItem, AiMessageListResponse } from '@/lib/api/ai-chat/aiChatInterface'
import { ChatMessageDisplay } from '../pages/RateChat'
import { InfiniteData, useQueryClient } from '@tanstack/react-query'
import { aiChatQueryKeys } from '@/lib/api/ai-chat/aiChatQueryKey'
import { ClientQuery } from '@/hooks/useClientQuery'
import { useCallback } from 'react'

export const useSetCacheMessage = () => {
    const queryClient = useQueryClient()

    const setCacheMessage = useCallback(
        async (messages: ChatMessageDisplay, clientQuery: ClientQuery) => {
            const key = aiChatQueryKeys.messages(clientQuery)
            await queryClient.cancelQueries({ queryKey: key })

            const optimisticMessage: AiMessageItem = {
                id: messages.id,
                content: messages.text,
                role: messages.role,
                createdAt: new Date().toISOString(),
                toolCalls: null,
            }

            queryClient.setQueriesData<InfiniteData<AiMessageListResponse, string | null>>(
                { queryKey: key },
                (old) => {
                    if (!old || old.pages.length === 0) {
                        return {
                            pages: [
                                {
                                    data: [optimisticMessage],
                                    statusCode: 200,
                                    message: 'Success',
                                    success: true,
                                    cursorPagination: {
                                        nextCursor: null,
                                        hasNext: false,
                                        hasNextPage: false,
                                        hasPreviousPage: false,
                                    },
                                },
                            ],
                            pageParams: [],
                        }
                    }

                    return {
                        ...old,
                        pages: old.pages.map((page) => ({
                            ...page,
                            data: [...page.data, optimisticMessage],
                        })),
                    }
                },
            )
        },
        [queryClient],
    )

    return { setCacheMessage }
}
