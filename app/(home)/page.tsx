'use client'
import { useState } from 'react'
import { currentUser, initialPosts, type ReviewPost } from '@/lib/feed-data'
import { ReviewComposer } from '@/features/home/ReviewComposer'
import { ReviewPostCard } from '@/features/home/ReviewPostCard'

export default function Home() {
    const [posts, setPosts] = useState<ReviewPost[]>(initialPosts)

    const toggleLike = (id: string) =>
        setPosts((prev) =>
            prev.map((p) =>
                p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p,
            ),
        )

    const addComment = (id: string, body: string) =>
        setPosts((prev) =>
            prev.map((p) =>
                p.id === id
                    ? {
                          ...p,
                          comments: [
                              ...p.comments,
                              {
                                  id: `c-${Date.now()}`,
                                  author: currentUser.name,
                                  avatar: currentUser.avatar,
                                  body,
                              },
                          ],
                      }
                    : p,
            ),
        )

    return (
        <main className="space-y-5">
            <h1 className="sr-only">Bảng tin đánh giá ăn uống, khách sạn và du lịch</h1>
            <ReviewComposer onPublish={(p) => setPosts((prev) => [p, ...prev])} />
            {posts.map((p) => (
                <ReviewPostCard
                    key={p.id}
                    post={p}
                    onToggleLike={toggleLike}
                    onComment={addComment}
                />
            ))}
        </main>
    )
}
