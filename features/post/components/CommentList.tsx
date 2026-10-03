import EmptyData from '@/components/EmptyData'
import { Rating } from '@/components/reui/rating'
import { Button } from '@/components/ui/button'
import ProfileAvatar from '@/features/auth/components/ProfileAvatar'
import { PostComment } from '@/features/create-post/postInterface'
import useClientQuery from '@/hooks/useClientQuery'
import { useGetCommentsByPostId } from '@/lib/api/post/postQuery'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import dayjs from 'dayjs'
import { ReplyIcon } from 'lucide-react'
import { memo, useEffect, useState } from 'react'
import { Truncate } from '@apollosuny/react-truncate'
import { AvatarTextSkeleton } from '@/components/AvatarTextSkeleton'

interface CommentListProps {
    postId: string
}

function CommentList({ postId }: CommentListProps) {
    const { clientQuery } = useClientQuery()
    const [stateComments, setStateComments] = useState<PostComment[] | null>(null)
    const { data, isLoading } = useGetCommentsByPostId(
        { postId, query: clientQuery },
        {
            enabled: !!postId,
        },
    )

    useEffect(() => {
        const commentData = data?.pages.flatMap((page) => page.data) ?? []
        if (commentData.length > 0) {
            setStateComments(commentData)
        }
    }, [data])

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4 p-3">
                {Array.from({ length: 5 }).map((_, index) => (
                    <AvatarTextSkeleton key={index} />
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4 p-3">
            {stateComments?.length > 0 ? (
                stateComments?.map((comment) => (
                    <div key={comment.id} className="flex gap-2 w-full">
                        <ProfileAvatar
                            rootClassName="items-start w-full"
                            extraClassName="w-full"
                            avatarUrl={comment.author.avatarUrl}
                            userName={comment.author.userName}
                            afterName={
                                <p className="text-sm text-gray-600">
                                    {getTimeAgo(dayjs(comment.createdAt), { relativeDays: true })}
                                </p>
                            }
                            extra={
                                <div className="flex flex-col w-full">
                                    <Truncate
                                        lines={2}
                                        moreLabel={<span className="font-semibold">Xem thêm</span>}
                                        lessLabel={
                                            <span className="font-semibold">...Thu gọn</span>
                                        }
                                        className="mb-1"
                                    >
                                        {comment.content}
                                    </Truncate>
                                    <Rating rating={comment.rating} />
                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="sm">
                                            <ReplyIcon className="w-4 h-4" /> Trả lời
                                        </Button>
                                        {comment.status === 'pending' && (
                                            <span className="text-sm text-gray-600">Đang gửi</span>
                                        )}
                                        {/* <Button variant="ghost" size="sm">
                                            <EditIcon className="w-4 h-4" /> Sửa
                                        </Button>
                                        <Button variant="ghost" size="sm">
                                            <TrashIcon className="w-4 h-4" /> Xóa
                                        </Button> */}
                                    </div>
                                </div>
                            }
                        />
                    </div>
                ))
            ) : (
                <EmptyData description="Chưa có đánh giá bài viết" className="pt-0" />
            )}
        </div>
    )
}

export default memo(CommentList)
