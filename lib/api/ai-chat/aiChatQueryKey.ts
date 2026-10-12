// Query keys cho AI chat — dùng chung giữa query hooks và invalidate

import { ClientQuery } from '@/hooks/useClientQuery'
import queryString from 'query-string'

export enum AiChatQueryKey {
    GET_CONVERSATIONS = 'ai-chat.get-conversations',
    GET_MESSAGES = 'ai-chat.get-messages',
    CREATE_CONVERSATION = 'ai-chat.create-conversation',
}

export const aiChatQueryKeys = {
    conversations: (params?: Record<string, unknown>) =>
        [AiChatQueryKey.GET_CONVERSATIONS, params] as const,
    messages: (clientQuery: ClientQuery) => {
        const query = queryString.parse(clientQuery.query as string)
        return [
            AiChatQueryKey.GET_MESSAGES,
            query.conversationId,
            clientQuery.currentPage,
            clientQuery.pageSize,
        ] as const
    },
}
