import { AvatarTextSkeleton } from '@/components/AvatarTextSkeleton'
import { Button } from '@/components/ui/button'
import { PostComment } from '@/features/create-post/postInterface'
import useClientQuery from '@/hooks/useClientQuery'
import { useGetRepliesByParentCommentId } from '@/lib/api/post/postQuery'
import { CommentItem } from './CommentItem'
import { Fragment, useMemo, useState } from 'react'

interface ReplyCommentProps {
    comment: PostComment
    onReplyToComment?: (comment: PostComment) => void
}

export const ReplyComment = ({ comment, onReplyToComment }: ReplyCommentProps) => {
    const [showAllReplies, setShowAllReplies] = useState(false)
    const { clientQuery } = useClientQuery({ pageSize: 10 })
    const { data, isLoading } = useGetRepliesByParentCommentId(
        {
            parentCommentId: comment.id,
            clientQuery,
        },
        {
            enabled: !!comment.id && showAllReplies,
        },
    )

    const handleReplyClick = (childComment: PostComment) => {
        // Đổi id child thành id parent để biến thành reply parent thay vì reply child
        const replyChild = {
            ...childComment,
            id: comment.id,
        }

        onReplyToComment?.(replyChild)
    }

    const handleLoadReplies = () => {
        setShowAllReplies((prev) => !prev)
    }

    const commentReplies = useMemo(() => {
        return data?.pages.flatMap((page) => page.data) ?? []
    }, [data])

    const hasNext = data?.pages[-1]?.cursorPagination?.hasNext

    if (comment.replyCount === 0) {
        return null
    }

    return (
        <div className="flex flex-col justify-start ml-10 gap-2">
            {/* Replies section */}
            {isLoading ? (
                <AvatarTextSkeleton length={3} rootClassName="mt-2" />
            ) : (
                commentReplies.length > 0 &&
                showAllReplies && (
                    <Fragment>
                        {commentReplies.map((reply) => (
                            <CommentItem
                                key={reply.id}
                                isChild
                                comment={reply}
                                onReplyToComment={handleReplyClick}
                            />
                        ))}
                    </Fragment>
                )
            )}

            {comment.replyCount > 0 && !isLoading && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLoadReplies}
                    disabled={isLoading}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-700 h-4 w-fit px-0"
                >
                    <span className="w-7 h-[1px] bg-gray-300" />
                    {showAllReplies
                        ? !hasNext
                            ? 'Ẩn trả lời'
                            : `Xem thêm ${comment.replyCount - commentReplies.length} trả lời`
                        : `Xem thêm ${comment.replyCount} trả lời`}
                </Button>
            )}
        </div>
    )
}
