'use client'

import EmptyData from '@/components/EmptyData'
import PostSkeleton from '@/components/PostSkeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ReviewPostCard } from '@/features/post/ReviewPostCard'
import { useGetPostById } from '@/lib/api/post/postQuery'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function PostDetailPage() {
    const { postId } = useParams()
    const [open, setOpen] = useState(true)
    const { data, isLoading } = useGetPostById(postId as string, { enabled: !!postId })
    const post = data?.data
    const router = useRouter()

    const handleClose = (open: boolean) => {
        if (!open) {
            setOpen(false)
            router.back()
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="md:min-w-md max-h-[90vh] overflow-y-auto gap-0 p-0">
                <DialogHeader className="border-b py-3">
                    <DialogTitle className="text-center">
                        Bài đánh giá của {post?.author.userName}
                    </DialogTitle>
                </DialogHeader>
                {isLoading ? (
                    <PostSkeleton />
                ) : post ? (
                    <ReviewPostCard post={post} isReview classNames="border-none p-0" />
                ) : (
                    <EmptyData description="Bài đánh giá đã bị xóa hoặc không tổn tại" />
                )}
            </DialogContent>
        </Dialog>
    )
}
