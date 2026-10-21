// API layer cho module AiChat — base /ai-chat trên server
import { ApiErrorResponse, WriteResponse } from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import {
    AiConversationListResponse,
    AiMessageListResponse,
    CreateAiConversationPayload,
} from './aiChatInterface'
import { ClientQuery } from '@/hooks/useClientQuery'

export class AiChatApi extends BaseApi {
    constructor() {
        super('/ai-chat')
    }

    /** Lấy danh sách conversations (page-based) */
    async getConversations(query?: ClientQuery): Promise<AiConversationListResponse> {
        return (await this.get(`/conversations`, { params: query })) as AiConversationListResponse
    }

    /** Lấy messages của 1 conversation (cursor-based, conversationId nằm trong query string) */
    async getMessages(query: ClientQuery): Promise<AiMessageListResponse> {
        return (await this.get(`/messages`, { params: query })) as AiMessageListResponse
    }

    /** Tạo conversation mới */
    async createConversation(payload: CreateAiConversationPayload): Promise<WriteResponse> {
        return await this.post(`/conversations`, payload, undefined, {
            requireAuth: true,
        })
    }
}

export const aiChatApi = new AiChatApi()

// Re-export type cho ApiErrorResponse tiện dùng ở query hooks
export type { ApiErrorResponse }
