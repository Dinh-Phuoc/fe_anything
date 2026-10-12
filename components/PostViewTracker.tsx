'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useInView } from 'react-intersection-observer'
import { useMarkPostViewed } from '@/lib/api/post/postQuery'

interface PostViewTrackerProps {
    postId: string
    /** Threshold 0-1, default 0.5 (50%) */
    threshold?: number
    /** Minimum duration in ms, default 1000 */
    minDurationMs?: number
    /** Whether to track (e.g., user is authenticated) */
    enabled?: boolean
}

/**
 * Tracks when a post becomes visible in viewport.
 *
 * - Triggers only once per postId per session
 * - Requires post to be visible for at least `minDurationMs` (default 1000ms)
 * - Requires at least `threshold` (default 50%) of element to be visible
 * - Requires user to be authenticated (`enabled` prop)
 */
export function PostViewTracker({
    postId,
    threshold = 0.5,
    minDurationMs = 1000,
    enabled = true,
}: PostViewTrackerProps) {
    const { mutate: markViewed } = useMarkPostViewed()

    // Track if already triggered for this post
    const triggeredRef = useRef<Set<string>>(new Set())
    // Track intersection start time
    const intersectStartRef = useRef<number | null>(null)
    // Track if element is currently intersecting
    const isIntersectingRef = useRef(false)
    // Track inView state
    const inViewRef = useRef(false)

    const { ref: inViewRefCallback, inView } = useInView({
        threshold,
        // Trigger multiple times if user scrolls away and back
        triggerOnce: false,
        // Use root margin to detect when element is about to enter viewport
        rootMargin: '50px 0px',
    })

    const handleView = useCallback(() => {
        if (!postId || !enabled) return
        if (triggeredRef.current.has(postId)) return

        triggeredRef.current.add(postId)

        // Fire and forget - don't block UI on error
        markViewed(postId, {
            onError: () => {
                // Remove from triggered set so it can retry on next view
                triggeredRef.current.delete(postId)
            },
        })
    }, [postId, enabled, markViewed])

    // Update ref when inView changes
    useEffect(() => {
        inViewRef.current = inView
    }, [inView])

    useEffect(() => {
        if (!enabled || !postId) return
        if (triggeredRef.current.has(postId)) return

        if (inView) {
            if (!isIntersectingRef.current) {
                // Start of intersection
                isIntersectingRef.current = true
                intersectStartRef.current = Date.now()
            }

            // Check if minimum duration has passed
            const elapsed = Date.now() - (intersectStartRef.current ?? Date.now())
            if (elapsed >= minDurationMs) {
                handleView()
                // Reset tracking state
                isIntersectingRef.current = false
                intersectStartRef.current = null
            }
        } else {
            // User scrolled away - reset tracking
            isIntersectingRef.current = false
            intersectStartRef.current = null
        }
    }, [inView, postId, enabled, minDurationMs, handleView])

    // Render invisible element for intersection observer to track
    return (
        <div
            ref={inViewRefCallback}
            aria-hidden="true"
            style={{
                height: 1,
                width: '100%',
                pointerEvents: 'none',
            }}
        />
    )
}
