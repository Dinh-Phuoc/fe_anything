'use client'
import { useRef, useState } from 'react'
import { currentUser, type ReviewPost } from '@/lib/feed-data'

type Props = {
    onPublish: (post: ReviewPost) => void
}

export function ReviewComposer({ onPublish }: Props) {
    const [body, setBody] = useState('')
    const [address, setAddress] = useState('')
    const [photo, setPhoto] = useState<string | null>(null)
    const fileRef = useRef<HTMLInputElement>(null)

    const canPost = body.trim().length > 0

    function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (file) setPhoto(URL.createObjectURL(file))
    }

    function publish() {
        if (!canPost) return
        onPublish({
            id: `p-${Date.now()}`,
            author: currentUser.name,
            avatar: currentUser.avatar,
            time: 'vừa xong',
            category: 'Đánh giá mới',
            rating: 5,
            body: body.trim(),
            ...(photo ? { photo } : {}),
            place: address.trim() || 'Chưa gắn địa điểm',
            address: address.trim(),
            likes: 0,
            liked: false,
            comments: [],
        })
        setBody('')
        setAddress('')
        setPhoto(null)
    }

    return (
        <section className="border-sand rounded-2xl border bg-card p-4">
            <div className="flex gap-3">
                <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    width={512}
                    height={512}
                    loading="lazy"
                    className="size-10 shrink-0 rounded-full object-cover"
                />
                <div className="flex-1">
                    <textarea
                        rows={2}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Chia sẻ đánh giá của bạn — một món ăn, một khách sạn, một cung đường…"
                        className="bg-sand/60 placeholder:text-subtle focus:ring-brand/40 w-full resize-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:outline-none"
                    />

                    {photo && (
                        <div className="relative mt-3 overflow-hidden rounded-xl">
                            <img src={photo} alt="Ảnh đã chọn" className="w-full object-cover" />
                            <button
                                onClick={() => setPhoto(null)}
                                className="bg-ink/80 text-cream absolute top-2 right-2 rounded-lg px-2 py-1 text-xs font-medium"
                            >
                                Bỏ ảnh
                            </button>
                        </div>
                    )}

                    <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Địa chỉ nơi được đánh giá"
                        className="bg-sand/60 placeholder:text-subtle focus:ring-brand/30 mt-3 w-full rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:outline-none"
                    />

                    <div className="mt-3 flex items-center gap-2">
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFile}
                            className="hidden"
                        />
                        <button
                            onClick={() => fileRef.current?.click()}
                            className="text-teal hover:bg-sand flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
                        >
                            <span>▣</span> Thêm ảnh
                        </button>
                        <button
                            onClick={publish}
                            disabled={!canPost}
                            className="bg-brand text-brand-foreground hover:bg-brand/90 ml-auto rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-50"
                        >
                            Đăng đánh giá
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}
