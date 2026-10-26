'use client'

import EmptyData from '@/components/EmptyData'
import PostSkeleton from '@/components/PostSkeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useGetPostById } from '@/lib/api/post/postQuery'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useState, useRef } from 'react'
import { CreateComment, type CreateCommentRef } from './Comments/CreateComment'
import CommentList from './Comments/CommentList'
import ReviewPostCard from '../ReviewPostCard'
import { PostComment } from '@/features/create-post/postInterface'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import { useMediaQuery } from 'react-responsive'

interface ReplyState {
    parentComment: PostComment
}

export default function PostDetailPage({ isDialog = true }: { isDialog?: boolean }) {
    const { postId } = useParams()
    const [open, setOpen] = useState(true)
    const [replyState, setReplyState] = useState<ReplyState | null>(null)
    const { data, isLoading } = useGetPostById(postId as string, { enabled: !!postId })
    const post = data?.data
    const searchParams = useSearchParams()
    const isInternalRouter = searchParams.get('type') === 'internal'
    const router = useRouter()
    const commentRef = useRef<CreateCommentRef>(null)
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const isMobile = useMediaQuery({ maxWidth: 767 })

    const handleClose = (open: boolean) => {
        if (!open) {
            setOpen(false)
            if (isInternalRouter) {
                router.back()
            } else {
                if (post?.author.id) {
                    router.push(`/connoisseur/${post?.author.id}`)
                } else {
                    router.push('/')
                }
            }
        }
    }

    const handleReplyToComment = (comment: PostComment) => {
        setReplyState({ parentComment: comment })
        handleFocusTextarea()
    }

    const handleReplyChange = (reply: ReplyState | null) => {
        setReplyState(reply)
    }

    const handleFocusTextarea = () => {
        setTimeout(() => {
            commentRef.current?.focus()
        }, 50)
    }

    if (isMobile) {
        return (
            <Drawer open={open} onOpenChange={handleClose}>
                <DrawerContent className="h-[100dvh]">
                    <div className="h-full relative overflow-y-auto" ref={scrollContainerRef}>
                        <div className="flex justify-center mt-2">
                            <span className="text-md text-muted-foreground">Đánh giá bài viết</span>
                        </div>

                        {isLoading ? (
                            <PostSkeleton classNames="rounded-none" />
                        ) : post ? (
                            <>
                                <div className="py-2">
                                    <CommentList
                                        postId={post.id}
                                        scrollContainerRef={scrollContainerRef}
                                        onReplyToComment={handleReplyToComment}
                                    />
                                </div>
                                <CreateComment
                                    className="fixed w-full"
                                    ref={commentRef}
                                    postId={post.id}
                                    replyState={replyState}
                                    onReplyChange={handleReplyChange}
                                />
                            </>
                        ) : (
                            <EmptyData description="Bài đánh giá đã bị xóa hoặc không tổn tại" />
                        )}
                    </div>
                </DrawerContent>
            </Drawer>
        )
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent
                ref={scrollContainerRef}
                className="md:min-w-md max-w-full max-h-full rounded-none md:rounded-xl md:max-h-[90vh] overflow-y-auto gap-0 p-0 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-rounded-full"
            >
                <div className="relative">
                    <DialogHeader className="border-b py-3">
                        <DialogTitle className="text-center">Bài đánh giá</DialogTitle>
                    </DialogHeader>
                    {isLoading ? (
                        <PostSkeleton classNames="rounded-none" />
                    ) : post ? (
                        <>
                            <ReviewPostCard post={post} classNames="border-none p-0" />
                            <div className="border-t pt-2">
                                <CommentList
                                    postId={post.id}
                                    scrollContainerRef={scrollContainerRef}
                                    onReplyToComment={handleReplyToComment}
                                />
                            </div>
                            <CreateComment
                                ref={commentRef}
                                postId={post.id}
                                replyState={replyState}
                                onReplyChange={handleReplyChange}
                            />
                        </>
                    ) : (
                        <EmptyData description="Bài đánh giá đã bị xóa hoặc không tổn tại" />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
