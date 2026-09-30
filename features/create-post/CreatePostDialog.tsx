'use client'

import { Fragment, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'

import { FaLink, FaRegImages } from 'react-icons/fa'

import AddLinkDialog from './AddLinkDialog'

import { Rating } from '@/components/reui/rating'
import useProfileStore from '@/stores/useProfileStore'
import ProfileAvatar from '../auth/components/ProfileAvatar'

import {
    IMAGE_ACCEPT,
    LinkInterface,
    MAX_CONTENT_LENGTH,
    MAX_IMAGE_SIZE_MB,
    MAX_IMAGES,
} from './postInterface'

import { type FileWithPreview } from '@/hooks/use-file-upload'
import { useCreatePost } from '@/lib/api/post/postQuery'
import { Card, CardContent } from '@/components/ui/card'
import { Tooltip } from '@/components/ui/tooltip'
import { Field, FieldGroup } from '@/components/ui/field'
import { SelectedImagesPreview } from './SelectedImagesPreview'
import { LinkPreview } from './LinkPreview'
import { CreatePostStep } from '@/interfaces/tourContext'
import { useTour } from '@/components/ui/tour'
import { CreatePostRequest } from '@/lib/api/post/postInterface'
import { useUploadMultiple } from '@/lib/api/uploads/uploadQuery'
import { ApiErrorResponse } from '@/interfaces/responseInterfaces'

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

const createPostSchema = z.object({
    content: z.string().trim().min(1, 'Vui lòng nhập nội dung.'),
    rating: z.number().min(1, 'Vui lòng chọn số sao.').max(5, 'Số sao không hợp lệ.'),
})

type CreatePostForm = z.infer<typeof createPostSchema>

interface CreatePostDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

function makeFileWithPreview(file: File): FileWithPreview {
    return {
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
    }
}

export default function CreatePostDialog({ open, onOpenChange }: CreatePostDialogProps) {
    const profile = useProfileStore((state) => state.profile)
    const uploadMultiple = useUploadMultiple()
    const [links, setLinks] = useState<LinkInterface[]>([])
    const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([])
    const [isUploading, setIsUploading] = useState(false)
    const [linkDialogOpen, setLinkDialogOpen] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const tour = useTour()

    const {
        register,
        control,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<CreatePostForm>({
        resolver: zodResolver(createPostSchema),
        defaultValues: {
            content: '',
            rating: 0,
        },
    })

    const isSubmitDisabled = watch('content') === '' || watch('rating') === 0

    // useEffect(() => {
    //     tour.start(TourName.CREATE_POST)
    // }, [])

    const createPostMutation = useCreatePost()

    const isPending = isUploading || createPostMutation.isPending

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? [])

        if (files.length === 0) return

        const newFiles = files.map(makeFileWithPreview)

        setSelectedFiles((prev) => {
            const existing = [...prev]
            const combined = [...existing, ...newFiles]
            return combined.slice(0, MAX_IMAGES)
        })

        // Reset input để có thể chọn lại cùng file
        e.target.value = ''
    }

    const handleClearImages = () => {
        // Revoke object URLs để tránh memory leak
        selectedFiles.forEach((file) => {
            if (file.preview) {
                URL.revokeObjectURL(file.preview)
            }
        })
        setSelectedFiles([])
    }

    const handleConfirmLinks = (newLinks: LinkInterface[]) => {
        setLinks(newLinks)
    }

    const handleRemoveLink = (index: number) => {
        setLinks((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
    }

    const handleReset = () => {
        handleClearImages()
        reset()
        setLinks([])
    }

    const onSubmit = async (data: CreatePostForm) => {
        try {
            setIsUploading(true)
            const files = selectedFiles
                .map((item) => item.file)
                .filter((file): file is File => file instanceof File)
            const images = files.length > 0 ? (await uploadMultiple.mutateAsync(files)).data : []

            const payload: CreatePostRequest = {
                content: data.content.trim(),
                rating: data.rating,
                links: links.length > 0 ? links : undefined,
                images: images.length > 0 ? images : undefined,
            }

            await createPostMutation
                .mutateAsync(payload)
                .then((res) => {
                    toast.add({
                        title: res.message ?? 'Đăng bài thành công',
                        type: 'success',
                    })
                    handleReset()
                    onOpenChange(false)
                })
                .catch((error: unknown) => {
                    const errorResponse = error as ApiErrorResponse
                    toast.add({
                        title:
                            errorResponse.response.data.success ??
                            'Đã xảy ra lỗi. Vui lòng thử lại.',
                        type: 'error',
                    })
                })
        } catch (error: unknown) {
            const errorResponse = error as ApiErrorResponse
            toast.add({
                title: errorResponse.response.data.success ?? 'Đã xảy ra lỗi. Vui lòng thử lại.',
                type: 'error',
            })
        } finally {
            setIsUploading(false)
        }
    }

    const hasSelectedFiles = selectedFiles.length > 0

    return (
        <Fragment>
            <Dialog
                open={open}
                onOpenChange={(nextOpen) => {
                    if (isPending) return
                    onOpenChange(nextOpen)
                }}
            >
                <form>
                    <DialogContent className="flex flex-col gap-3">
                        {/* Header */}
                        <DialogHeader className="shrink-0 border-b pb-2">
                            <DialogTitle className="text-center font-semibold">
                                Tạo bài đánh giá
                            </DialogTitle>
                        </DialogHeader>

                        <div className="-mx-4 max-h-[50vh] overflow-y-auto px-4">
                            <FieldGroup className="gap-4">
                                {/* Avatar + rating */}
                                <div className="flex items-center gap-3">
                                    <ProfileAvatar
                                        userId={profile?.id}
                                        extraClassName="max-w-[250px]"
                                        className="size-10"
                                        extra={
                                            <span
                                                className="flex items-center gap-1 text-xs text-muted-foreground"
                                                data-tour-step-id={CreatePostStep.STEP_1}
                                            >
                                                <p className="shrink-0">Đánh giá: </p>
                                                <Field className="flex flex-col items-center gap-2">
                                                    <Controller
                                                        name="rating"
                                                        control={control}
                                                        render={({ field }) => (
                                                            <Rating
                                                                rating={field.value}
                                                                editable={!isPending}
                                                                onRatingChange={field.onChange}
                                                                size="sm"
                                                            />
                                                        )}
                                                    />
                                                </Field>
                                            </span>
                                        }
                                    />
                                </div>

                                {/* Content */}
                                <Field
                                    className="space-y-2"
                                    data-tour-step-id={CreatePostStep.STEP_2}
                                >
                                    <Textarea
                                        id="content"
                                        placeholder="Trải nghiệm của bạn như thế nào?"
                                        disabled={isPending}
                                        maxLength={MAX_CONTENT_LENGTH}
                                        className="min-h-32 p-0 resize-none border-0 shadow-none focus-visible:ring-0"
                                        {...register('content')}
                                    />
                                    {errors.content && (
                                        <p className="text-sm text-destructive">
                                            {errors.content.message}
                                        </p>
                                    )}
                                </Field>
                            </FieldGroup>

                            <div className="flex flex-col gap-2">
                                {/* Preview ảnh đã chọn */}
                                {hasSelectedFiles && (
                                    <SelectedImagesPreview
                                        files={selectedFiles}
                                        onClear={handleClearImages}
                                    />
                                )}

                                {/* Links đã thêm */}
                                {links.length > 0 && (
                                    <LinkPreview
                                        links={links}
                                        onRemove={handleRemoveLink}
                                        isPending={isPending}
                                    />
                                )}
                            </div>
                        </div>

                        {/* Hidden file input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={IMAGE_ACCEPT}
                            multiple
                            className="hidden"
                            onChange={handleFileInputChange}
                        />

                        <div className="shrink-0 flex flex-col">
                            <Card className="p-1 mb-2 rounded-[10px] h-9">
                                <CardContent
                                    className="flex items-center justify-between"
                                    data-tour-step-id={CreatePostStep.STEP_3}
                                >
                                    <p className="text-sm font-medium">Thêm thông tin</p>
                                    <div className="flex items-center gap-1">
                                        <Tooltip
                                            content={
                                                <p>
                                                    Ảnh/Video (Giới hạn {MAX_IMAGES} ảnh, mỗi ảnh
                                                    tối đa {MAX_IMAGE_SIZE_MB}MB)
                                                </p>
                                            }
                                            contentProps={{ side: 'bottom' }}
                                        >
                                            <Button
                                                data-tour-step-id={CreatePostStep.STEP_4}
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isPending}
                                                aria-label="Thêm ảnh"
                                            >
                                                <FaRegImages className="size-5 text-green-600" />
                                            </Button>
                                        </Tooltip>

                                        <Tooltip
                                            content={<p>Thêm liên kết</p>}
                                            contentProps={{ side: 'bottom' }}
                                        >
                                            <Button
                                                data-tour-step-id={CreatePostStep.STEP_5}
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setLinkDialogOpen(true)}
                                                disabled={isPending}
                                                aria-label="Thêm liên kết"
                                            >
                                                <FaLink className="size-5 text-blue-600" />
                                            </Button>
                                        </Tooltip>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Submit */}
                            <Button
                                onClick={handleSubmit(onSubmit)}
                                disabled={isPending || isSubmitDisabled}
                                aria-disabled={isPending || isSubmitDisabled}
                                aria-label="Đăng bài đánh giá"
                                size="lg"
                                data-tour-step-id={CreatePostStep.STEP_6}
                            >
                                {isPending && <Spinner className="size-4" />}
                                {isUploading
                                    ? 'Đang upload ảnh...'
                                    : createPostMutation.isPending
                                      ? 'Đang đăng bài...'
                                      : 'Đăng bài'}
                            </Button>
                        </div>
                    </DialogContent>
                </form>
            </Dialog>

            {/* Modal thêm link */}
            <AddLinkDialog
                open={linkDialogOpen}
                onOpenChange={setLinkDialogOpen}
                onConfirm={handleConfirmLinks}
            />
        </Fragment>
    )
}
