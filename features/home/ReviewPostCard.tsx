'use client'
import { useState } from 'react'
import { currentUser, type ReviewPost } from '@/lib/feed-data'
import Image from 'next/image'

type Props = {
    post: ReviewPost
    onToggleLike: (id: string) => void
    onComment: (id: string, body: string) => void
}

export function ReviewPostCard({ post, onToggleLike, onComment }: Props) {
    const [draft, setDraft] = useState('')

    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        post.address || post.place,
    )}`

    function submit(e: React.FormEvent) {
        e.preventDefault()
        if (!draft.trim()) return
        onComment(post.id, draft.trim())
        setDraft('')
    }

    return (
        <article className="border-sand overflow-hidden rounded-2xl border bg-card">
            <div className="flex items-center gap-3 p-4">
                <Image
                    src={post.avatar || '/sea.jpg'}
                    alt={post.author}
                    width={512}
                    height={512}
                    loading="lazy"
                    className="size-10 shrink-0 rounded-full object-cover"
                />
                <div className="flex-1">
                    <p className="text-sm font-semibold">
                        {post.author} <span className="text-subtle font-normal">· {post.time}</span>
                    </p>
                    <p className="text-subtle text-xs">
                        {post.category} · {post.rating.toFixed(1)} ★
                    </p>
                </div>
                <button className="text-subtle hover:text-ink text-lg leading-none">⋯</button>
            </div>

            <p className="px-4 pb-3 text-[15px] leading-relaxed">{post.body}</p>

            {post.photo && (
                <Image
                    src={post.photo}
                    alt={post.place}
                    width={1200}
                    height={800}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                />
            )}

            {post.address && (
                <p className="text-subtle px-4 pt-3 text-xs">
                    <span className="text-brand">◎</span>{' '}
                    <span className="text-ink font-medium">{post.place}</span> · {post.address}
                </p>
            )}

            <div className="flex items-center gap-2 px-4 pt-3 text-sm">
                <button
                    onClick={() => onToggleLike(post.id)}
                    className={`hover:bg-sand flex items-center gap-2 rounded-lg px-3 py-2 font-medium ${
                        post.liked ? 'text-brand' : ''
                    }`}
                >
                    <span className="text-brand">{post.liked ? '♥' : '♡'}</span> {post.likes}
                </button>
                <span className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium">
                    <span className="text-teal">✎</span> {post.comments.length}
                </span>
                <a
                    href={mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-teal text-teal-foreground hover:bg-teal/90 ml-auto flex items-center gap-2 rounded-lg px-3 py-2 font-semibold"
                >
                    ◎ Google Map
                </a>
            </div>

            <div className="border-sand border-t px-4 py-3">
                <form onSubmit={submit} className="flex gap-2">
                    <Image
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        width={512}
                        height={512}
                        loading="lazy"
                        className="size-8 shrink-0 rounded-full object-cover"
                    />
                    <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Viết bình luận…"
                        className="bg-sand/60 placeholder:text-subtle focus:ring-brand/30 flex-1 rounded-full px-4 py-2 text-sm focus:ring-2 focus:outline-none"
                    />
                </form>
                {post.comments.map((c) => (
                    <p key={c.id} className="text-ink mt-3 pl-10 text-sm">
                        <span className="text-teal font-semibold">{c.author}</span> {c.body}
                    </p>
                ))}
            </div>
        </article>
    )
}
