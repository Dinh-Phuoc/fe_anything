'use client'

import useProfileStore from '@/stores/useProfileStore'
/**
 * useConversationStorage — đồng bộ conversationId đang chọn với localStorage.
 *
 * Flow:
 *  - Lần đầu mount (client): đọc giá trị đã lưu → trả về conversationId (string | null).
 *  - Khi state thay đổi (setConversationId): ghi lại vào localStorage.
 *  - Khi clearConversation(): xoá key khỏi localStorage.
 *
 * Ưu điểm:
 *  - SSR-safe: trên server luôn trả `null`, chỉ truy cập `window` khi đã mount ở client.
 *  - Đồng bộ giữa nhiều tab (lắng nghe sự kiện `storage`).
 */

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'ai-chat:selected-conversation-id'

function readFromStorage(userId: string): string | null {
    if (typeof window === 'undefined') return null
    try {
        return window.localStorage.getItem(`${STORAGE_KEY}:${userId}`)
    } catch {
        // localStorage có thể bị block (private mode, quota...) — fallback null
        return null
    }
}

function writeToStorage(userId: string, value: string | null): void {
    if (typeof window === 'undefined') return
    try {
        if (value === null || userId === undefined) {
            window.localStorage.removeItem(`${STORAGE_KEY}:${userId}`)
        } else {
            window.localStorage.setItem(`${STORAGE_KEY}:${userId}`, value)
        }
    } catch {
        // Bỏ qua lỗi ghi — vẫn giữ state trong memory để UX không bị gián đoạn
    }
}

export interface UseConversationStorageReturn {
    /** conversationId đang chọn (null = chưa chọn / chưa từng chat) */
    conversationId: string | null
    /** Cập nhật conversationId + đồng bộ vào localStorage */
    setConversationId: (id: string | null) => void
    /** Xoá conversationId khỏi state + localStorage */
    clearConversation: () => void
}

export function useConversationStorage(): UseConversationStorageReturn {
    // SSR: luôn null. Client sẽ sync từ localStorage trong useEffect bên dưới.
    const [conversationId, setConversationIdState] = useState<string | null>(null)
    const profile = useProfileStore((state) => state.profile)
    const [hydrated, setHydrated] = useState(false)

    // Hydrate từ localStorage khi mount phía client + lắng nghe thay đổi từ tab khác
    useEffect(() => {
        setConversationIdState(readFromStorage(profile?.id ?? ''))
        setHydrated(true)

        const handleStorage = (e: StorageEvent) => {
            if (e.key !== STORAGE_KEY) return
            setConversationIdState(e.newValue)
        }
        window.addEventListener('storage', handleStorage)
        return () => window.removeEventListener('storage', handleStorage)
    }, [])

    const setConversationId = useCallback((id: string | null) => {
        setConversationIdState(id)
        writeToStorage(profile?.id ?? '', id)
    }, [])

    const clearConversation = useCallback(() => {
        setConversationIdState(null)
        writeToStorage(profile?.id ?? '', null)
    }, [])

    // Trả conversationId hydrated nếu đã sync; nếu chưa thì vẫn dùng null để tránh mismatch SSR
    return {
        conversationId: hydrated ? conversationId : null,
        setConversationId,
        clearConversation,
    }
}
