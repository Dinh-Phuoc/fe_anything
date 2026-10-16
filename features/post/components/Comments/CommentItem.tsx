'use client'
import { Rating } from '@/components/reui/rating'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import ProfileAvatar from '@/features/auth/components/ProfileAvatar'
import { PostComment, ReactionType } from '@/features/create-post/postInterface'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import { Truncate } from '@apollosuny/react-truncate'
import dayjs from 'dayjs'
import { AiFillDislike, AiFillLike, AiOutlineDislike, AiOutlineLike } from 'react-icons/ai'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { toast } from '@/components/ui/toast'
import { useDebouncedCallback } from 'use-debounce'
import AuthRequired from '@/components/AuthRequired'
import { useReactToComment } from '@/lib/api/post/postQuery'

interface CommentItemProps {
    comment: PostComment
    isChild?: boolean
    onReplyToComment?: (comment: PostComment) => void
    postId?: string
}

const formatCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
}
type Reaction = ReactionType | null

function getNextComment(comment: PostComment, reactionType: ReactionType): PostComment {
    const previous = comment.myReaction
    const next: Reaction = previous === reactionType ? null : reactionType

    if (previous === next) return comment

    return {
        ...comment,
        myReaction: next,
        likeCount:
            comment.likeCount +
            Number(next === ReactionType.Like) -
            Number(previous === ReactionType.Like),
        dislikeCount:
            comment.dislikeCount +
            Number(next === ReactionType.Dislike) -
            Number(previous === ReactionType.Dislike),
    }
}
export const CommentItem = memo(
    ({ comment, isChild = false, onReplyToComment }: CommentItemProps) => {
        const [clientComment, setClientComment] = useState<PostComment>(comment)
        const { mutate: reactToComment } = useReactToComment()

        const commentRef = useRef(clientComment)
        const pendingRef = useRef<{
            initial: ReactionType
            latest: ReactionType
        } | null>(null)

        useEffect(() => {
            commentRef.current = clientComment
        }, [clientComment])

        const debouncedReact = useDebouncedCallback(() => {
            const pending = pendingRef.current
            pendingRef.current = null

            if (!pending || pending.initial === pending.latest) return

            reactToComment(
                {
                    commentId: comment.id,
                    reactionType: pending.latest,
                },
                {
                    onError: (error) => {
                        // Chỉ rollback nếu chưa có thao tác mới hơn.
                        if (commentRef.current.myReaction === pending.latest) {
                            commentRef.current = {
                                ...commentRef.current,
                                myReaction: pending.initial,
                            }
                        }

                        toast.add({
                            title:
                                error.response?.data.message ||
                                'Đã có lỗi xảy ra, vui lòng thử lại sau.',
                            type: 'error',
                        })
                    },
                },
            )
        }, 500)

        const handleReact = useCallback(
            (reactionType: ReactionType) => {
                const previous = commentRef.current
                const next = getNextComment(previous, reactionType)

                commentRef.current = next
                setClientComment(next)

                if (!pendingRef.current) {
                    pendingRef.current = {
                        initial: previous.myReaction,
                        latest: next.myReaction,
                    }
                } else {
                    pendingRef.current.latest = next.myReaction
                }

                debouncedReact()
            },
            [comment.id, debouncedReact, reactToComment, setClientComment],
        )

        return (
            <ProfileAvatar
                rootClassName="items-start w-full"
                extraClassName="w-full"
                sizeAvatar={isChild ? 'sm' : 'md'}
                avatarUrl={clientComment.author.avatarUrl}
                userName={clientComment.author.userName}
                afterName={
                    <p className="text-xs text-gray-600">
                        {getTimeAgo(dayjs(clientComment.createdAt), { relativeDays: true })}
                    </p>
                }
                extra={
                    <div className="flex flex-col w-full">
                        <Truncate
                            lines={2}
                            moreLabel={<span className="font-semibold">Xem thêm</span>}
                            lessLabel={<span className="font-semibold">...Thu gọn</span>}
                        >
                            {clientComment.content.trim()}
                        </Truncate>
                        {!isChild && (
                            <Rating rating={clientComment.rating} size="sm" className="mt-1" />
                        )}
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="px-0 font-semibold text-gray-500 text-xs"
                                onClick={() => onReplyToComment?.(comment)}
                            >
                                Trả lời
                            </Button>
                            <div className="flex items-center gap-1">
                                <AuthRequired onAction={() => handleReact(ReactionType.Like)}>
                                    {(handleClick) => (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={`px-1 `}
                                            onClick={handleClick}
                                        >
                                            {clientComment.myReaction === ReactionType.Like ? (
                                                <AiFillLike className="size-4" />
                                            ) : (
                                                <AiOutlineLike className="size-4" />
                                            )}
                                            {formatCount(clientComment.likeCount)}
                                        </Button>
                                    )}
                                </AuthRequired>
                                <AuthRequired onAction={() => handleReact(ReactionType.Dislike)}>
                                    {(handleClick) => (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={`px-1 `}
                                            onClick={handleClick}
                                        >
                                            {clientComment.myReaction === 1 ? (
                                                <AiFillDislike className="size-4" />
                                            ) : (
                                                <AiOutlineDislike className="size-4" />
                                            )}
                                            {formatCount(clientComment.dislikeCount)}
                                        </Button>
                                    )}
                                </AuthRequired>
                            </div>
                            {clientComment.status === 'pending' && (
                                <span className="text-xs font-semibold text-gray-300 flex items-center gap-1">
                                    <Spinner className="size-3" /> Đang gửi
                                </span>
                            )}
                        </div>
                    </div>
                }
            />
        )
    },
)
