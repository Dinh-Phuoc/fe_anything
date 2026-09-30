'use client'
import { AiFillDislike, AiFillLike, AiOutlineDislike, AiOutlineLike } from 'react-icons/ai'
import { VscCommentDiscussionQuote } from 'react-icons/vsc'
import { FaBookmark, FaRegBookmark, FaStar } from 'react-icons/fa'
import { Post, ReactionType } from '../create-post/postInterface'
import { ImageGallery } from '@/components/reui/image-gallery'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import dayjs from 'dayjs'
import useProfileStore from '@/stores/useProfileStore'
import { IoMdLink } from 'react-icons/io'
import { useBookmarkPost, useReactToPost } from '@/lib/api/post/postQuery'
import { useCallback, useState } from 'react'
import { toast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { useDebouncedCallback } from 'use-debounce'
import AuthRequired from '@/components/AuthRequired'
import { ExpandableText } from '@/components/ExpandableText'

type Props = {
    post: Post
}

export function ReviewPostCard({ post }: Props) {
    const currentUser = useProfileStore((state) => state.profile)
    const [clientPost, setClientPost] = useState<Post>(post)
    const { mutate: reactToPost } = useReactToPost()
    const { mutate: bookmarkPost } = useBookmarkPost()

    const debouncedReact = useDebouncedCallback((reactionType: ReactionType) => {
        reactToPost(
            { postId: post.id, reactionType },
            {
                onError: (error) => {
                    setClientPost({ ...post })
                    toast.add({
                        title:
                            error.response?.data.message ||
                            'Đã có lỗi xảy ra, vui lòng thử lại sau.',
                        type: 'error',
                    })
                },
            },
        )
    }, 1000)

    const handleReactToPost = useCallback((reactionType: ReactionType) => {
        setClientPost((prev) => {
            if (prev.myReaction === null) {
                return {
                    ...prev,
                    myReaction: reactionType,
                    likeCount:
                        reactionType === ReactionType.Like ? prev.likeCount + 1 : prev.likeCount,
                    dislikeCount:
                        reactionType === ReactionType.Dislike
                            ? prev.dislikeCount + 1
                            : prev.dislikeCount,
                }
            } else if (prev.myReaction === reactionType) {
                return {
                    ...prev,
                    myReaction: null,
                    ...(reactionType === ReactionType.Like
                        ? { likeCount: Math.max(prev.likeCount - 1, 0) }
                        : { dislikeCount: Math.max(prev.dislikeCount - 1, 0) }),
                }
            } else {
                return {
                    ...prev,
                    myReaction: reactionType,
                    ...(reactionType === ReactionType.Like
                        ? {
                              likeCount: prev.likeCount + 1,
                              dislikeCount: Math.max(prev.dislikeCount - 1, 0),
                          }
                        : {
                              dislikeCount: prev.dislikeCount + 1,
                              likeCount: Math.max(prev.likeCount - 1, 0),
                          }),
                }
            }
        })
        debouncedReact(reactionType)
    }, [])

    const handleBookmarkPost = () => {
        bookmarkPost(clientPost.id)
    }

    return (
        <article className="border-sand mb-2 overflow-hidden sm:rounded-2xl sm:border bg-card">
            <ProfileAvatar
                avatarUrl={clientPost.author.avatarUrl}
                fullName={clientPost.author.fullName}
                afterName={
                    <span className="text-muted-foreground text-xs">
                        {getTimeAgo(dayjs(clientPost.createdAt), { relativeDays: true })}
                    </span>
                }
                extra={
                    <span className="text-muted-foreground text-sm flex items-baseline gap-1">
                        Điểm đánh giá:{' '}
                        <span className="flex items-baseline gap-0.5">
                            {clientPost.rating} <FaStar className="size-2.5 text-yellow-500" />
                        </span>
                    </span>
                }
                rootClassName="px-4 pt-4"
            />

            <div className="px-4 py-3">
                <ExpandableText text={clientPost.content} lines={3} />
            </div>

            {clientPost.images.length > 0 && (
                <ImageGallery images={clientPost.images.map((image) => image.url)} />
            )}

            <div className="flex items-center px-4 py-3 text-sm gap-1 justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex items-center">
                        <AuthRequired onAction={() => handleReactToPost(ReactionType.Like)}>
                            {(handleClick) => (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={`rounded-lg`}
                                    onClick={handleClick}
                                >
                                    {clientPost.myReaction === ReactionType.Like ? (
                                        <AiFillLike className="size-6" />
                                    ) : (
                                        <AiOutlineLike className="size-6" />
                                    )}
                                </Button>
                            )}
                        </AuthRequired>
                        <span className="text-xs">{clientPost.likeCount}</span>{' '}
                    </div>

                    <div className="flex items-center">
                        <AuthRequired onAction={() => handleReactToPost(ReactionType.Dislike)}>
                            {(handleClick) => (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={`rounded-lg`}
                                    onClick={handleClick}
                                >
                                    {clientPost.myReaction === ReactionType.Dislike ? (
                                        <AiFillDislike className="size-6" />
                                    ) : (
                                        <AiOutlineDislike className="size-6" />
                                    )}
                                </Button>
                            )}
                        </AuthRequired>
                        <span className="text-xs">{clientPost.dislikeCount}</span>
                    </div>

                    <div className="flex items-center">
                        <AuthRequired onAction={() => {}}>
                            {(handleClick) => (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={`rounded-lg`}
                                    onClick={handleClick}
                                >
                                    <VscCommentDiscussionQuote className="size-6" />
                                </Button>
                            )}
                        </AuthRequired>
                        <span className="text-teal">{clientPost.commentCount}</span>
                    </div>

                    <div className="flex items-center">
                        <AuthRequired onAction={() => {}}>
                            {(handleClick) => (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={`rounded-lg`}
                                    onClick={handleClick}
                                >
                                    <IoMdLink className="size-6" />
                                </Button>
                            )}
                        </AuthRequired>
                        <span className="text-xs">{clientPost.links.length}</span>
                    </div>
                </div>

                <div className="flex items-center">
                    <AuthRequired onAction={() => {}}>
                        {(handleClick) => (
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`rounded-lg`}
                                onClick={handleClick}
                            >
                                {clientPost.isBookmarked ? (
                                    <FaBookmark className="size-6" />
                                ) : (
                                    <FaRegBookmark className="size-6" />
                                )}
                            </Button>
                        )}
                    </AuthRequired>
                </div>
            </div>

            {currentUser && (
                <div className="border-sand border-t px-4 py-3">
                    <form className="flex gap-2">
                        <ProfileAvatar
                            avatarUrl={currentUser?.avatarUrl}
                            fullName={currentUser?.fullName}
                            onlyAvatar
                        />
                        <input
                            placeholder="Viết bình luận…"
                            className="bg-sand/60 placeholder:text-subtle focus:ring-brand/30 flex-1 rounded-full px-4 py-2 text-sm focus:ring-2 focus:outline-none"
                        />
                    </form>
                </div>
            )}
        </article>
    )
}
