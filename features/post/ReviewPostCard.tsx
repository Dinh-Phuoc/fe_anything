'use client'
import { AiFillDislike, AiFillLike, AiOutlineDislike, AiOutlineLike } from 'react-icons/ai'
import { FaBookmark, FaRegBookmark, FaStar } from 'react-icons/fa'
import { Post, ReactionType } from '../create-post/postInterface'
import { ImageGallery } from '@/components/reui/image-gallery'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import { getTimeAgo } from '@/lib/utils/dateCoverter'
import dayjs from 'dayjs'
import { useBookmarkPost, useReactToPost } from '@/lib/api/post/postQuery'
import { memo, useCallback, useState } from 'react'
import { toast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { useDebouncedCallback } from 'use-debounce'
import AuthRequired from '@/components/AuthRequired'
import { ListLink } from './components/ListLink'
import { cn } from 'cn'
import { Truncate } from '@apollosuny/react-truncate'
import { VscCommentDiscussionQuote } from 'react-icons/vsc'
import { PostViewTracker } from '@/components/PostViewTracker'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Spinner } from '@/components/ui/spinner'

type Props = {
    post: Post
    classNames?: string
    // onFocusTextarea?: () => void
    // shouldRevokeFocus?: boolean
}

function ReviewPostCard({ post, classNames }: Props) {
    const [clientPost, setClientPost] = useState<Post>(post)
    const router = useRouter()
    const { mutate: reactToPost } = useReactToPost()
    const { mutate: bookmarkPost } = useBookmarkPost()

    // Check if user is authenticated - use selector for reactivity
    const profile = useProfileStore((state) => state.profile)
    const isAuthenticated = !!profile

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

    const debouncedBookmark = useDebouncedCallback(() => {
        bookmarkPost(
            { postId: clientPost.id, isBookmarked: clientPost.isBookmarked },
            {
                onError: (error) => {
                    setClientPost(post)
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

    const handleBookmarkPost = useCallback(() => {
        setClientPost((prev) => {
            return {
                ...prev,
                isBookmarked: !prev.isBookmarked,
            }
        })
        debouncedBookmark()
    }, [])

    const handleComment = () => {
        // if (shouldRevokeFocus) {
        //     onFocusTextarea?.()
        //     return
        // }
        router.push(`/connoisseur/${post.author.id}/${post.id}?type=internal`)
    }

    if (clientPost.id && clientPost.id.startsWith('temp-')) {
        return (
            <div
                className={cn(
                    'border-sand mb-2 flex items-center justify-between sm:rounded-2xl sm:border bg-card p-4',
                    classNames,
                )}
            >
                <ProfileAvatar
                    avatarUrl={clientPost.author?.avatarUrl}
                    userName={
                        <span className="text-md font-bold">{clientPost.author.userName}</span>
                    }
                />
                <div className="flex items-center justify-center">
                    <p className="text-center text-sm text-muted-foreground">Tạo bài đánh giá...</p>
                    <Spinner className="size-4 mx-auto" />
                </div>
            </div>
        )
    }

    return (
        <article
            className={cn(
                'border-sand mb-2 overflow-hidden sm:rounded-2xl sm:border bg-card',
                classNames,
            )}
        >
            {/* Track post view when visible for 1 second */}
            <PostViewTracker postId={post.id} enabled={isAuthenticated} />

            <ProfileAvatar
                avatarUrl={clientPost.author?.avatarUrl}
                userName={
                    <Link
                        href={`/connoisseur/${clientPost.author.id}`}
                        className="text-md font-bold"
                    >
                        {clientPost.author.userName}
                    </Link>
                }
                afterName={
                    <span className="text-muted-foreground text-xs">
                        {getTimeAgo(dayjs(clientPost.createdAt), { relativeDays: true })}
                    </span>
                }
                extra={
                    <span className="text-muted-foreground text-sm flex items-baseline gap-1">
                        {clientPost.rating ? (
                            <>
                                Điểm đánh giá:{' '}
                                <span className="flex items-baseline gap-0.5">
                                    {clientPost.rating}{' '}
                                    <FaStar className="size-2.5 text-yellow-500" />
                                </span>
                            </>
                        ) : (
                            'Hỏi đáp'
                        )}
                    </span>
                }
                rootClassName="px-3 pt-3"
            />

            <div className="px-3 pt-3 pb-0">
                <Truncate
                    lines={1}
                    className="whitespace-pre-line"
                    moreLabel={<span className="font-semibold">Xem thêm</span>}
                    lessLabel={<span className="font-semibold">...Thu gọn</span>}
                >
                    {clientPost.content}
                </Truncate>
            </div>

            {clientPost.images.length > 0 && (
                <ImageGallery images={clientPost.images.map((image) => image.url)} />
            )}

            {/* Action Buttons */}
            <div className="flex items-center px-3 py-3 text-sm gap-1 justify-between">
                <div className="flex items-center gap-2">
                    {/* Like Button */}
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

                    {/* Dislike Button */}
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

                    {/* Comment Button */}
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={handleComment}>
                            <VscCommentDiscussionQuote className="size-6" />
                        </Button>
                        <span className="text-teal">{post.commentCount}</span>
                    </div>

                    {/* Links */}
                    <ListLink links={clientPost.links} postId={clientPost.id} />
                </div>

                {/* Bookmark Button */}
                {profile?.id !== post.author.id && (
                    <div className="flex items-center">
                        <AuthRequired onAction={() => handleBookmarkPost()}>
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
                )}
            </div>
        </article>
    )
}

export default memo(ReviewPostCard)
