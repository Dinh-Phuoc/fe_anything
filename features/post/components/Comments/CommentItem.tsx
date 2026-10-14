import { Rating } from '@/components/reui/rating'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import ProfileAvatar from '@/features/auth/components/ProfileAvatar'
import { PostComment } from '@/features/create-post/postInterface'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import { Truncate } from '@apollosuny/react-truncate'
import dayjs from 'dayjs'

interface CommentItemProps {
    comment: PostComment
    isChild?: boolean
    onReplyToComment?: (comment: PostComment) => void
}
export const CommentItem = ({ comment, isChild = false, onReplyToComment }: CommentItemProps) => {
    const handleReplyClick = (comment: PostComment) => {
        onReplyToComment?.(comment)
    }

    return (
        <ProfileAvatar
            rootClassName="items-start w-full"
            extraClassName="w-full"
            sizeAvatar={isChild ? 'sm' : 'md'}
            avatarUrl={comment.author.avatarUrl}
            userName={comment.author.userName}
            afterName={
                <p className="text-xs text-gray-600">
                    {getTimeAgo(dayjs(comment.createdAt), { relativeDays: true })}
                </p>
            }
            extra={
                <div className="flex flex-col w-full">
                    <Truncate
                        lines={2}
                        moreLabel={<span className="font-semibold">Xem thêm</span>}
                        lessLabel={<span className="font-semibold">...Thu gọn</span>}
                    >
                        {comment.content.trim()}
                    </Truncate>
                    {!isChild && <Rating rating={comment.rating} size="sm" className="mt-1" />}
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="px-0 font-semibold text-gray-500 text-xs"
                            onClick={() => handleReplyClick(comment)}
                        >
                            Trả lời
                        </Button>
                        {/* <Button
                            variant="ghost"
                            size="sm"
                            className="px-0"
                            onClick={() => handleReplyClick(comment)}
                        >
                            <BiLike /> 999,9K
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="px-0"
                            onClick={() => handleReplyClick(comment)}
                        >
                            <BiDislike /> 999,9K
                        </Button> */}
                        {comment.status === 'pending' && (
                            <span className="text-xs font-semibold text-gray-300 flex items-center gap-1">
                                <Spinner className="size-3" /> Đang gửi
                            </span>
                        )}
                    </div>
                </div>
            }
        />
    )
}
