'use client'

import EmptyData from '@/components/EmptyData'
import PostSkeleton from '@/components/PostSkeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useGetPostById } from '@/lib/api/post/postQuery'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { CreateComment } from './CreateComment'
import CommentList from './CommentList'
import ReviewPostCard from '../ReviewPostCard'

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
            <DialogContent className="md:min-w-md max-h-[90vh] overflow-y-auto gap-0 p-0 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-rounded-full">
                <div className="relative">
                    <DialogHeader className="border-b py-3">
                        <DialogTitle className="text-center">
                            Bài đánh giá của {post?.author.userName}
                        </DialogTitle>
                    </DialogHeader>
                    {isLoading ? (
                        <PostSkeleton classNames="rounded-none" />
                    ) : post ? (
                        <>
                            <ReviewPostCard post={post} classNames="border-none p-0" />
                            <div className="border-t ">
                                <CommentList postId={post.id} />
                            </div>
                            <CreateComment postId={post.id} />
                        </>
                    ) : (
                        <EmptyData description="Bài đánh giá đã bị xóa hoặc không tổn tại" />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
