'use client'

/**
 * useSseChat — hook xử lý SSE từ endpoint /ai/chat-stream
 *
 * Backend trả về 4 loại event:
 *   - { type: 'text', content }
 *   - { type: 'tool_calls', calls: [{ callId, functionName }] }
 *   - { type: 'done', responseId }
 *   - { type: 'error', message }
 *
 * Hook nhận callback cho từng loại event để UI xử lý linh hoạt:
 *   - onText(chunk) — append vào message đang stream
 *   - onToolCalls(calls) — bật indicator / xử lý tool call
 *   - onDone(responseId) — đóng stream, lưu responseId cho lần gửi sau
 *   - onError(message) — báo toast, dừng stream
 *
 * Return:
 *   - send(input, payload) — bắt đầu stream
 *   - abort() — hủy stream hiện tại
 *   - status — 'idle' | 'streaming' | 'error'
 *
 * Implementation dùng native fetch + ReadableStream — không qua axios
 * interceptor để tránh xử lý body 2 lần. Cookie + CSRF vẫn được trình
 * duyệt tự đính kèm (withCredentials).
 */

import { useCallback, useRef, useState } from 'react'
import { ChatStreamPayload } from '@/lib/api/ai-chat/aiChatInterface'
import { llmApi } from '@/lib/api/llm/llmApi'

export type SseStatus = 'idle' | 'streaming' | 'error'

interface UseSseChatArgs {
    onText?: (chunk: string) => void
    onToolCalls?: (calls: Array<{ callId: string; functionName: string }>) => void
    onDone?: (responseId: string) => void
    onError?: (message: string) => void
}

interface SseSendArgs {
    input: string
    payload: ChatStreamPayload
}

export function useSseChat(args: UseSseChatArgs = {}) {
    const [status, setStatus] = useState<SseStatus>('idle')
    const abortRef = useRef<AbortController | null>(null)
    const callbacksRef = useRef(args)

    // Luôn lưu callbacks mới nhất để không bị stale closure
    callbacksRef.current = args

    const abort = useCallback(() => {
        abortRef.current?.abort()
        abortRef.current = null
        setStatus('idle')
    }, [])

    const send = useCallback(async ({ input, payload }: SseSendArgs) => {
        // Hủy stream cũ trước khi bắt đầu stream mới
        abortRef.current?.abort()

        const controller = new AbortController()
        abortRef.current = controller
        setStatus('streaming')

        try {
            const stream: any = await llmApi.chatStream(
                { ...payload, message: input },
                controller.signal,
            )
            console.log('🚀 ~ useSseChat ~ stream:', stream)

            // if (!response.ok || !response.body) {
            //     // Thử đọc body dạng JSON để lấy message lỗi từ BE
            //     let errorMessage = `HTTP ${response.status}`
            //     try {
            //         const errorBody = await response.json()
            //         errorMessage = errorBody?.message ?? errorBody?.error ?? errorMessage
            //     } catch {
            //         // Không parse được, giữ errorMessage mặc định
            //     }
            //     setStatus('error')
            //     callbacksRef.current.onError?.(errorMessage)
            //     return
            // }

            const reader = stream.getReader()
            const decoder = new TextDecoder()
            let buffer = ''

            while (true) {
                const { value, done } = await reader.read()
                if (done) break

                buffer += decoder.decode(value, { stream: true })

                // Tách theo event SSE: mỗi event kết thúc bằng "\n\n"
                let separatorIndex: number
                while ((separatorIndex = buffer.indexOf('\n\n')) !== -1) {
                    const rawEvent = buffer.slice(0, separatorIndex)
                    buffer = buffer.slice(separatorIndex + 2)

                    const dataLine = rawEvent.split('\n').find((line) => line.startsWith('data:'))

                    if (!dataLine) continue

                    const json = dataLine.slice(5).trim()
                    if (!json) continue

                    try {
                        const parsed = JSON.parse(json)
                        handleSseEvent(parsed, callbacksRef.current)
                    } catch {
                        // Bỏ qua chunk JSON không hợp lệ
                    }
                }
            }

            setStatus('idle')
        } catch (err: any) {
            // Client abort — không báo lỗi
            if (err?.name === 'AbortError' || controller.signal.aborted) {
                setStatus('idle')
                return
            }

            setStatus('error')
            callbacksRef.current.onError?.(err?.message || 'Có lỗi xảy ra khi kết nối AI.')
        } finally {
            if (abortRef.current === controller) {
                abortRef.current = null
            }
        }
    }, [])

    return { send, abort, status }
}

function handleSseEvent(event: { type: string; [k: string]: any }, callbacks: UseSseChatArgs) {
    switch (event.type) {
        case 'text':
            callbacks.onText?.(event.content ?? '')
            break
        case 'tool_calls':
            callbacks.onToolCalls?.(event.calls ?? [])
            break
        case 'done':
            callbacks.onDone?.(event.responseId ?? '')
            break
        case 'error':
            callbacks.onError?.(event.message ?? 'Lỗi AI không xác định.')
            break
        default:
            // Bỏ qua event không nhận diện
            break
    }
}
