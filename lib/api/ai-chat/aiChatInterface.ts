// Interface mapping với BE response ở Modules/AiChat/DTOs/

import { PagePaginationMeta, CursorPaginationMeta } from '@/interfaces/responseInterfaces'

/**
 * Role của message trong conversation — khớp OpenAI.Chat.ChatMessageRole
 * BE trả về 'user' | 'assistant' | 'system' | 'tool' (string enum).
 */
export type AiMessageRole = 'user' | 'assistant' | 'system' | 'tool'

/** Conversation item trong danh sách (BE: AiConversationResponseDto) */
export interface AiConversationItem {
    id: string
    title: string | null
    previousResponseId: string | null
    messageCount?: number | null
}

/** Response phân trang page-based cho conversations (BE: ApiResponse.PagePaginated) */
export interface AiConversationListResponse {
    statusCode: number
    message: string
    success: boolean
    data: AiConversationItem[]
    pagePagination: PagePaginationMeta
}

/** Tool call trong message (BE: AiToolCallResponseDto) */
export interface AiToolCallItem {
    id: string
    toolCallId: string
    functionName: string
    argumentsJson: string
    resultJson: string | null
}

/** Message trong conversation (BE: AiMessageResponseDto) */
export interface AiMessageItem {
    id: string
    role: ChatMessageRole
    content: string
    createdAt: string
    toolCalls: AiToolCallItem[] | null
}

/** Response cursor-based cho messages (BE: ApiResponse.CursorPaginated) */
export interface AiMessageListResponse {
    statusCode: number
    message: string
    success: boolean
    data: AiMessageItem[]
    cursorPagination: CursorPaginationMeta
}

/** Payload tạo conversation (BE: CreateAiConversationDto) */
export interface CreateAiConversationPayload {
    title: string
    previousResponseId?: string | null
}

/** Payload gửi message stream (BE: ChatRequestDto) */
export interface ChatStreamPayload {
    previousResponseId?: string | null
    conversationId?: string | null
    message: string
    isRetry?: boolean
}

/** Các loại event SSE backend gửi về */
export type SseEvent =
    | { type: 'text'; content: string }
    | {
          type: 'tool_calls'
          calls: Array<{ callId: string; functionName: string }>
      }
    | { type: 'done'; responseId: string }
    | { type: 'error'; message: string }

export enum ChatMessageRole {
    System = 0,
    User = 1,
    Assistant = 2,
    Tool = 3,
    Function = 4,
    Developer = 5,
}
