'use client'

import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'

import { FaLink, FaRegImages } from 'react-icons/fa'

import AddLinkDialog from './components/AddLinkDialog'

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
import { SelectedImagesPreview } from './components/SelectedImagesPreview'
import { LinkPreview } from './components/LinkPreview'
import { CreatePostStep, TourName } from '@/interfaces/tourContext'
import { useTour } from '@/components/ui/tour'
import { CreatePostRequest } from '@/lib/api/post/postInterface'
import { useUploadMultiple } from '@/lib/api/uploads/uploadQuery'
import { ApiErrorResponse } from '@/interfaces/responseInterfaces'
import { Switch } from '@/components/ui/switch'
import { useGetTourSettings } from '@/lib/api/user-settings/userSettingsQuery'
import { cn } from '@/lib/utils'
import { IoChevronBackOutline } from 'react-icons/io5'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { PostQueryKey } from '@/lib/api/post/postQueryKey'

const createPostSchema = z
    .object({
        content: z
            .string()
            .trim()
            .min(1, 'Vui lòng nhập nội dung.')
            .max(MAX_CONTENT_LENGTH, 'Nội dung không được vượt quá 3000 ký tự.'),
        rating: z
            .number()
            .int()
            .min(1, 'Vui lòng chọn số sao đánh giá.')
            .max(5, 'Số sao không hợp lệ.')
            .nullable(),
        isRateMode: z.boolean(),
    })
    .superRefine((data, ctx) => {
        if (data.isRateMode && data.rating === 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Vui lòng chọn số sao đánh giá.',
            })
        }
    })

type CreatePostForm = z.infer<typeof createPostSchema>

interface CreatePostDialogProps {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    isDialog?: boolean
}

function makeFileWithPreview(file: File): FileWithPreview {
    return {
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
    }
}

export default function CreatePostDialog({
    open,
    onOpenChange,
    isDialog = true,
}: CreatePostDialogProps) {
    const profile = useProfileStore((state) => state.profile)
    const uploadMultiple = useUploadMultiple()
    const [links, setLinks] = useState<LinkInterface[]>([])
    const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([])
    const [linkDialogOpen, setLinkDialogOpen] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const queryClient = useQueryClient()
    const tour = useTour()
    const router = useRouter()
    // Fetch tour settings to check if user has completed the tour
    const { data: tourSettingsData } = useGetTourSettings()

    const {
        register,
        control,
        setValue,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<CreatePostForm>({
        resolver: zodResolver(createPostSchema),
        defaultValues: {
            content: '',
            rating: 0,
            isRateMode: true,
        },
    })

    const isRateMode = watch('isRateMode')
    const isSubmitDisabled = watch('content') === '' || (isRateMode && watch('rating') === 0)

    const tourStartedRef = useRef(false)

    // Start tour when dialog opens and user hasn't completed the create post tour
    useEffect(() => {
        if (
            open &&
            tourSettingsData?.data &&
            !tourSettingsData.data.hasCompletedCreatePostTour &&
            !tourStartedRef.current
        ) {
            tourStartedRef.current = true
            tour.start(TourName.CREATE_POST)
        }
        // Reset the ref when dialog closes (so tour can start again next time)
        if (!open) {
            tourStartedRef.current = false
        }
    }, [open, tourSettingsData?.data, tour])

    // Reset tour started ref when tour completes or closes
    useEffect(() => {
        if (!open) {
            tourStartedRef.current = false
        }
    }, [open])

    const createPostMutation = useCreatePost()

    const isPending = createPostMutation.isPending || uploadMultiple.isPending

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

    const handleClearImage = (image: FileWithPreview) => {
        setSelectedFiles((prev) => prev.filter((item) => item.id !== image.id))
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
                    onOpenChange?.(false)
                    queryClient.refetchQueries({ queryKey: [PostQueryKey.GET_POSTS] })
                })
                .catch((error: unknown) => {
                    const errorResponse = error as ApiErrorResponse
                    toast.add({
                        title:
                            errorResponse.response.data.message ??
                            'Đã xảy ra lỗi. Vui lòng thử lại.',
                        type: 'error',
                    })
                })
        } catch (error: unknown) {
            const errorResponse = error as ApiErrorResponse
            toast.add({
                title: errorResponse.response.data.message ?? 'Đã xảy ra lỗi. Vui lòng thử lại.',
                type: 'error',
            })
        }
    }

    const hasSelectedFiles = selectedFiles.length > 0

    const ParentComponent = isDialog ? Dialog : 'div'
    const ContentComponent = isDialog ? DialogContent : 'div'
    const HeaderComponent = isDialog ? DialogHeader : 'div'
    const TitleComponent = isDialog ? DialogTitle : 'div'

    const handleBack = (event) => {
        event.preventDefault()
        router.back()
    }

    return (
        <>
            <ParentComponent
                open={open}
                onOpenChange={(nextOpen) => {
                    if (isPending || !isDialog) return
                    onOpenChange?.(nextOpen)
                }}
                className={cn(!isDialog && 'max-h-full h-[100dvh]')}
            >
                <form className={cn(!isDialog && 'h-full')}>
                    <ContentComponent
                        className={cn('flex flex-col gap-3', !isDialog && 'relative h-full')}
                    >
                        {/* Header */}
                        <HeaderComponent
                            className={cn('shrink-0 border-b pb-2', !isDialog && 'py-4 relative')}
                        >
                            {!isDialog && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleBack}
                                    className="absolute top-1/2 -translate-y-1/2 left-4"
                                    aria-label="Đóng tạo đánh giá"
                                >
                                    <IoChevronBackOutline className="size-5" />
                                </Button>
                            )}
                            <TitleComponent className="flex items-center justify-center gap-2">
                                <span className="text-center font-semibold">
                                    {isRateMode ? 'Tạo bài đánh giá' : 'Tạo bài hỏi đáp'}
                                </span>
                                <Controller
                                    name="isRateMode"
                                    control={control}
                                    render={({ field }) => (
                                        <Switch
                                            id="rate-mode"
                                            data-tour-step-id={CreatePostStep.STEP_1}
                                            checked={field.value}
                                            onCheckedChange={(checked) => {
                                                if (!checked) {
                                                    setValue('rating', null)
                                                }
                                                field.onChange(checked)
                                            }}
                                        />
                                    )}
                                />
                            </TitleComponent>
                        </HeaderComponent>

                        <div
                            className={cn(
                                '-mx-4 max-h-[50vh] overflow-y-auto px-4',
                                !isDialog && 'max-h-[100dvh] px-9 pb-35',
                            )}
                        >
                            <FieldGroup className="gap-4">
                                {/* Avatar + rating */}
                                <div className="flex items-center gap-3">
                                    <ProfileAvatar
                                        avatarUrl={profile?.avatarUrl}
                                        userName={profile?.userName}
                                        extraClassName="max-w-[250px]"
                                        className="size-10"
                                        extra={
                                            isRateMode ? (
                                                <div className="flex flex-col justify-start">
                                                    <span
                                                        className="flex items-center gap-1 text-xs text-muted-foreground"
                                                        data-tour-step-id={CreatePostStep.STEP_2}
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
                                                                        onRatingChange={
                                                                            field.onChange
                                                                        }
                                                                        size="sm"
                                                                    />
                                                                )}
                                                            />
                                                        </Field>
                                                    </span>
                                                    {errors.rating && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.rating.message}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <p className="shrink-0">Hỏi đáp</p>
                                                </span>
                                            )
                                        }
                                    />
                                    {errors.rating && (
                                        <p className="text-sm text-destructive">
                                            {errors.rating.message} {watch('rating')}
                                        </p>
                                    )}
                                </div>

                                {/* Content */}
                                <Field data-tour-step-id={CreatePostStep.STEP_3}>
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

                            <div className="flex flex-col gap-2 mt-4">
                                {/* Preview ảnh đã chọn */}
                                {hasSelectedFiles && (
                                    <SelectedImagesPreview
                                        files={selectedFiles}
                                        onClear={handleClearImages}
                                        onClearImage={handleClearImage}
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

                        <div
                            className={cn(
                                'shrink-0 flex flex-col w-full',
                                !isDialog && 'fixed bottom-5 left-0 right-0 px-4',
                            )}
                        >
                            <Card className="p-1 mb-2 rounded-[10px] h-9">
                                <CardContent
                                    className="flex items-center justify-between"
                                    data-tour-step-id={CreatePostStep.STEP_4}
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
                                                data-tour-step-id={CreatePostStep.STEP_5}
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
                                                data-tour-step-id={CreatePostStep.STEP_6}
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
                                data-tour-step-id={CreatePostStep.STEP_7}
                            >
                                {isPending ? (
                                    <span className="flex items-center gap-2">
                                        <Spinner className="size-4" />
                                        Đang đăng bài...
                                    </span>
                                ) : (
                                    'Đăng bài'
                                )}
                            </Button>
                        </div>
                    </ContentComponent>
                </form>
            </ParentComponent>

            {/* Modal thêm link */}
            <AddLinkDialog
                open={linkDialogOpen}
                isDialog={isDialog}
                onOpenChange={setLinkDialogOpen}
                onConfirm={handleConfirmLinks}
            />
        </>
    )
}
