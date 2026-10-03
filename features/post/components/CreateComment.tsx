import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { RoundedButton } from '@/components/RoundedButton'
import { SendIcon } from 'lucide-react'
import useProfileStore from '@/stores/useProfileStore'
import ProfileAvatar from '@/features/auth/components/ProfileAvatar'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { useCreateComment } from '@/lib/api/post/postQuery'
import { toast } from '@/components/ui/toast'
import { Rating } from '@/components/reui/rating'

interface CreateCommentProps {
    postId: string
}

const formSchema = z.object({
    comment: z.string().min(5, { message: 'Phải đánh giá ít nhất 5 ký tự' }),
    rating: z
        .number()
        .min(1, { message: 'Vui lòng chọn số sao' })
        .max(5, { message: 'Tối đa 5 sao' }),
})

export const CreateComment = ({ postId }: CreateCommentProps) => {
    const profile = useProfileStore((state) => state.profile)
    const { mutate: createComment } = useCreateComment()
    const { register, handleSubmit, watch, reset, setValue } = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            comment: '',
            rating: null,
        },
    })

    const handleSubmitComment = (data: z.infer<typeof formSchema>) => {
        reset()
        createComment(
            {
                postId,
                content: data.comment,
                parentCommentId: null,
                rating: data.rating,
            },
            {
                onError: () => {
                    toast.add({ title: 'Tạo đánh giá thất bại', type: 'error' })
                },
            },
        )
    }

    return (
        <div className="border-t p-4 sticky bottom-0 bg-white">
            <form action="POST" onSubmit={handleSubmit(handleSubmitComment)}>
                <div className="flex items-end gap-2">
                    <ProfileAvatar
                        avatarUrl={profile?.avatarUrl}
                        userName={profile?.userName}
                        onlyAvatar
                    />
                    <InputGroup style={{ opacity: 1, backgroundColor: 'white' }}>
                        <InputGroupTextarea
                            {...register('comment')}
                            placeholder="Viết đánh giá..."
                            className="w-full min-h-10 max-h-30"
                            spellCheck={false}
                            maxLength={1000}
                            rows={1}
                        />

                        <InputGroupAddon align="block-end" className="pb-0 justify-between">
                            <Rating
                                rating={watch('rating')}
                                onRatingChange={(rating) => setValue('rating', rating)}
                                editable
                            />
                            <RoundedButton
                                size="sm"
                                type="submit"
                                disabled={!watch('comment') || !watch('rating')}
                            >
                                <SendIcon />
                            </RoundedButton>
                        </InputGroupAddon>
                    </InputGroup>
                </div>
            </form>
        </div>
    )
}
