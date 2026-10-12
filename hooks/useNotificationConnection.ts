'use client'

import { useEffect, useRef, useCallback } from 'react'
import * as signalR from '@microsoft/signalr'
import { useQueryClient } from '@tanstack/react-query'
import type { NotificationDto } from '@/lib/api/notifications/notificationInterface'
import { notificationQueryKeys } from '@/lib/api/notifications/notificationQueryKey'
import { config } from '@/configurations/config'
import useProfileStore from '@/stores/useProfileStore'

const HUB_URL = `${config.API_URL}/hubs/notifications`

export function useNotificationConnection() {
    const profile = useProfileStore((state) => state.profile)
    const connectionRef = useRef<signalR.HubConnection | null>(null)
    const queryClient = useQueryClient()
    const isConnectingRef = useRef(false)

    const addNotificationToCache = useCallback(
        (notification: NotificationDto) => {
            queryClient.setQueriesData(
                { queryKey: notificationQueryKeys.list },
                (old: any) => {
                    if (!old?.pages || old.pages.length === 0) return old

                    const firstPage = old.pages[0]
                    const newGroup = {
                        notifications: [notification],
                        type: notification.type,
                        metadata: notification.metadata,
                        totalCount: 1,
                        displayText: `${notification.actorUserName} đã tương tác bài viết của bạn`,
                        primaryPostId: notification.metadata
                            ? JSON.parse(notification.metadata).postId ?? ''
                            : '',
                        primaryCommentId: notification.metadata
                            ? JSON.parse(notification.metadata).commentId
                            : undefined,
                        latestCreatedAt: notification.createdAt,
                        isRead: notification.isRead,
                    }

                    return {
                        ...old,
                        pages: [
                            {
                                ...firstPage,
                                data: [newGroup, ...firstPage.data],
                            },
                            ...old.pages.slice(1),
                        ],
                    }
                },
            )

            queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount })
        },
        [queryClient],
    )

    const startConnection = useCallback(async () => {
        if (!profile?.id || isConnectingRef.current) return
        if (connectionRef.current?.state === signalR.HubConnectionState.Connected) return

        isConnectingRef.current = true

        try {
            if (connectionRef.current) {
                await connectionRef.current.stop()
            }

            const connection = new signalR.HubConnectionBuilder()
                .withUrl(HUB_URL, {
                    withCredentials: true,
                })
                .withAutomaticReconnect({
                    nextRetryDelayInMilliseconds: (retryContext) => {
                        if (retryContext.previousRetryCount >= 5) {
                            return null
                        }
                        return Math.pow(2, retryContext.previousRetryCount) * 1000
                    },
                })
                .configureLogging(signalR.LogLevel.Warning)
                .build()

            connection.on('NotificationReceived', (notification: NotificationDto) => {
                console.log('📬 Received notification:', notification)
                addNotificationToCache(notification)
            })

            connection.onclose(() => {
                console.log('NotificationHub disconnected')
            })

            connection.onreconnecting(() => {
                console.log('NotificationHub reconnecting...')
            })

            connection.onreconnected(() => {
                console.log('NotificationHub reconnected')
                queryClient.invalidateQueries({ queryKey: notificationQueryKeys.unreadCount })
            })

            await connection.start()
            connectionRef.current = connection
            console.log('NotificationHub connected')
        } catch (error) {
            console.error('Failed to connect to NotificationHub:', error)
        } finally {
            isConnectingRef.current = false
        }
    }, [profile?.id, addNotificationToCache, queryClient])

    const stopConnection = useCallback(async () => {
        if (connectionRef.current) {
            await connectionRef.current.stop()
            connectionRef.current = null
            console.log('NotificationHub stopped')
        }
    }, [])

    useEffect(() => {
        if (profile?.id) {
            startConnection()
        } else {
            stopConnection()
        }

        return () => {
            stopConnection()
        }
    }, [profile?.id, startConnection, stopConnection])

    return {
        startConnection,
        stopConnection,
    }
}
