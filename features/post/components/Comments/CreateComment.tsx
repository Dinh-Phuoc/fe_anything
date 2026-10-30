import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { RoundedButton } from '@/components/RoundedButton'
import { SendIcon, XIcon } from 'lucide-react'
import useProfileStore from '@/stores/useProfileStore'
import ProfileAvatar from '@/features/auth/components/ProfileAvatar'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { useCreateComment } from '@/lib/api/post/postQuery'
import { toast } from '@/components/ui/toast'
import { Rating } from '@/components/reui/rating'
import { PostComment } from '@/features/create-post/postInterface'
import { cn } from 'cn'

// Schema cho comment thường (có rating, min 5 ký tự)
const normalCommentSchema = z.object({
    comment: z.string().min(5, { message: 'Phải đánh giá ít nhất 5 ký tự' }),
    rating: z
        .number()
        .min(1, { message: 'Vui lòng chọn số sao' })
        .max(5, { message: 'Tối đa 5 sao' }),
})

// Schema cho reply (không rating, min 1 ký tự)
const replySchema = z.object({
    comment: z.string().min(1, { message: 'Phải nhập nội dung' }),
})

interface ReplyState {
    parentComment: PostComment
}

export enum CommentType {
    COMMEN_POST,
    REPLY_PARENT_COMMENT,
    REPLY_COMMENT_CHILD,
}

export interface CreateCommentRef {
    focus: () => void
}

interface CreateCommentProps {
    postId: string
    replyState?: ReplyState | null
    onReplyChange?: (reply: ReplyState | null) => void
    className?: string
}

type NormalCommentForm = z.infer<typeof normalCommentSchema>
type ReplyForm = z.infer<typeof replySchema>
type CommentFormData = NormalCommentForm | ReplyForm

export const CreateComment = forwardRef<CreateCommentRef, CreateCommentProps>(
    ({ postId, replyState, onReplyChange, className }: CreateCommentProps, ref) => {
        const profile = useProfileStore((state) => state.profile)
        const { mutate: createComment } = useCreateComment()
        const textareaRef = useRef<HTMLTextAreaElement>(null)

        // Expose focus metho

        const isReplyMode = !!replyState
        const currentSchema = isReplyMode ? replySchema : normalCommentSchema

        const { register, handleSubmit, watch, reset, setValue, getValues, formState } =
            useForm<CommentFormData>({
                resolver: zodResolver(currentSchema),
                defaultValues: isReplyMode ? { comment: '' } : { comment: '', rating: null },
            })

        const { ref: registerRef, ...commentField } = register('comment')

        useImperativeHandle(ref, () => ({
            focus: () => {
                if (!replyState) {
                    reset({ comment: '', rating: null })
                }

                textareaRef.current?.focus()
            },
        }))

        const replyPrefix =
            isReplyMode && replyState ? `@${replyState.parentComment.author.userName} ` : ''

        // Khi vào reply mode, tự động điền @username
        useEffect(() => {
            if (isReplyMode && replyState) {
                const currentValue = getValues('comment')
                if (!currentValue) {
                    setValue('comment', replyPrefix)
                }
            }
        }, [isReplyMode, replyState])

        // Reset form khi thoát reply mode
        useEffect(() => {
            if (!isReplyMode) {
                reset({ comment: '', rating: null })
            }
        }, [isReplyMode])

        const handleSubmitComment = (data: CommentFormData) => {
            if (isReplyMode && replyState) {
                handleSubmitReply(data as ReplyForm)
            } else {
                handleSubmitNormalComment(data as NormalCommentForm)
            }
        }

        const handleSubmitNormalComment = (data: NormalCommentForm) => {
            createComment(
                {
                    postId,
                    content: data.comment.trim(),
                    parentCommentId: null,
                    rating: data.rating,
                },
                {
                    onSuccess: () => {
                        reset({ comment: '', rating: null })
                    },
                    onError: () => {
                        toast.add({ title: 'Tạo đánh giá thất bại', type: 'error' })
                    },
                },
            )
        }

        const handleSubmitReply = (data: ReplyForm) => {
            const content = data.comment.startsWith(replyPrefix)
                ? data.comment
                : replyPrefix + data.comment

            createComment(
                {
                    postId,
                    content,
                    parentCommentId: replyState!.parentComment.id,
                    rating: null,
                },
                {
                    onSuccess: () => {
                        onReplyChange?.(null)
                        reset()
                    },
                    onError: () => {
                        toast.add({ title: 'Gửi phản hồi thất bại', type: 'error' })
                    },
                },
            )
        }

        const handleCancelReply = () => {
            onReplyChange?.(null)
            reset()
        }

        const isSubmitDisabled = isReplyMode
            ? !watch('comment' as keyof CommentFormData) || formState.isSubmitting
            : !watch('comment' as keyof CommentFormData) ||
              !watch('rating' as keyof CommentFormData) ||
              formState.isSubmitting

        return (
            <div className={cn('border-t p-4 sticky bottom-0 bg-white', className)}>
                {/* Reply header */}
                {isReplyMode && replyState && (
                    <div className="flex items-center justify-between mb-2 ml-8 px-1">
                        <p className="text-sm text-gray-600">
                            Trả lời{' '}
                            <span className="font-medium">
                                @{replyState.parentComment.author.userName}
                            </span>
                        </p>
                        <button
                            type="button"
                            onClick={handleCancelReply}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            <XIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <form action="POST" onSubmit={handleSubmit(handleSubmitComment)}>
                    <div className="flex items-end gap-2">
                        <ProfileAvatar
                            avatarUrl={profile?.avatarUrl}
                            userName={profile?.userName}
                            onlyAvatar
                        />
                        <InputGroup style={{ opacity: 1, backgroundColor: 'white' }}>
                            <InputGroupTextarea
                                {...commentField}
                                ref={(element) => {
                                    textareaRef.current = element
                                    registerRef(element)
                                }}
                                placeholder={isReplyMode ? 'Viết phản hồi...' : 'Viết đánh giá...'}
                                className="w-full min-h-10 max-h-30"
                                spellCheck={false}
                                maxLength={1000}
                                rows={1}
                            />

                            <InputGroupAddon align="block-end" className="pb-0 justify-between">
                                {!isReplyMode ? (
                                    <Rating
                                        rating={
                                            watch(
                                                'rating' as keyof CommentFormData,
                                            ) as unknown as number
                                        }
                                        onRatingChange={(rating) =>
                                            setValue(
                                                'rating' as keyof CommentFormData,
                                                rating as unknown as string,
                                            )
                                        }
                                        editable
                                    />
                                ) : (
                                    <div />
                                )}
                                <RoundedButton size="sm" type="submit" disabled={isSubmitDisabled}>
                                    <SendIcon />
                                </RoundedButton>
                            </InputGroupAddon>
                        </InputGroup>
                    </div>
                </form>
            </div>
        )
    },
)
