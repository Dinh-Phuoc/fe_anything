import EmptyData from '@/components/EmptyData'
import { PostComment } from '@/features/create-post/postInterface'
import useClientQuery from '@/hooks/useClientQuery'
import { useGetCommentsByPostId } from '@/lib/api/post/postQuery'
import { memo, useEffect, useState } from 'react'
import { AvatarTextSkeleton } from '@/components/AvatarTextSkeleton'
import { ReplyComment } from './ReplyComment'
import { CommentItem } from './CommentItem'

interface CommentListProps {
    postId: string
    onReplyToComment?: (comment: PostComment) => void
}

function CommentList({ postId, onReplyToComment }: CommentListProps) {
    const { clientQuery } = useClientQuery()
    const [comments, setComments] = useState<PostComment[]>([])
    const { data, isLoading } = useGetCommentsByPostId(
        { postId, clientQuery },
        { enabled: !!postId },
    )

    useEffect(() => {
        const commentData = data?.pages.flatMap((page) => page.data) ?? []
        setComments(commentData)
    }, [data?.pages])

    const handleReplyClick = (comment: PostComment) => {
        onReplyToComment?.(comment)
    }

    if (isLoading) {
        return <AvatarTextSkeleton length={5} rootClassName="p-3" />
    }

    return (
        <div className="flex flex-col gap-4 p-3">
            {comments.length > 0 ? (
                comments.map((comment) => (
                    <div key={comment.id} className="flex flex-col w-full">
                        {/* Parent comment */}
                        <CommentItem comment={comment} onReplyToComment={handleReplyClick} />

                        {/* Reply comments */}
                        <ReplyComment comment={comment} onReplyToComment={handleReplyClick} />
                    </div>
                ))
            ) : (
                <EmptyData description="Chưa có đánh giá bài viết" className="pt-0" />
            )}
        </div>
    )
}

export default memo(CommentList)
