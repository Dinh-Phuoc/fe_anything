'use client'

import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { LoaderCircle, Pencil, User } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/toast'
import { useUpdateProfile } from '@/lib/api/users/usersQuery'
import { UsersQueryKey } from '@/lib/api/users/usersQueryKey'
import { useUploadSingle } from '@/lib/api/uploads/uploadQuery'
import useProfileStore from '@/stores/useProfileStore'
import { FaRegUser } from 'react-icons/fa'
import { MAX_IMAGE_SIZE_MB } from '@/features/create-post/postInterface'

const MAX_LENGTH_USERNAME = 20
const MIN_LENGTH_USERNAME = 6
const MAX_AVATAR_SIZE = 5 * 1024 * 1024 // 5MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const updateProfileSchema = z.object({
    userName: z
        .string()
        .trim()
        .min(MIN_LENGTH_USERNAME, `Tên người dùng cần ít nhất ${MIN_LENGTH_USERNAME} ký tự`)
        .max(MAX_LENGTH_USERNAME, `Tên người dùng không được vượt quá ${MAX_LENGTH_USERNAME} ký tự`)
        .regex(
            /^[a-zA-Z0-9_.]+$/,
            'Tên người dùng chỉ được chứa chữ cái, số, dấu gạch dưới (_), dấu chấm (.)',
        ),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

interface EditProfileDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    userId: string
    currentUserName: string
    currentAvatarUrl: string
}

export function EditProfileDialog({
    open,
    onOpenChange,
    userId,
    currentUserName,
    currentAvatarUrl,
}: EditProfileDialogProps) {
    const queryClient = useQueryClient()
    const setProfile = useProfileStore((state) => state.setProfile)
    const updateProfileMutation = useUpdateProfile()
    const uploadAvatarMutation = useUploadSingle()

    const fileInputRef = useRef<HTMLInputElement>(null)
    const previewUrlRef = useRef<string | null>(null)

    const [avatarPreview, setAvatarPreview] = useState<string>(currentAvatarUrl)
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarError, setAvatarError] = useState<string | null>(null)

    const form = useForm<UpdateProfileInput>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: { userName: currentUserName },
    })

    // Đồng bộ lại form mỗi khi mở dialog với dữ liệu mới nhất.
    useEffect(() => {
        if (!open) return

        form.reset({ userName: currentUserName })
        setAvatarPreview(currentAvatarUrl)
        setAvatarFile(null)
        setAvatarError(null)
    }, [open, currentUserName, currentAvatarUrl, form])

    // Giải phóng object URL để tránh rò rỉ bộ nhớ.
    useEffect(() => {
        return () => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current)
            }
        }
    }, [])

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ''

        if (!file) return

        if (!ACCEPTED_TYPES.includes(file.type)) {
            setAvatarError('Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP')
            return
        }

        if (file.size > MAX_AVATAR_SIZE) {
            setAvatarError('Kích thước ảnh tối đa là 5MB')
            return
        }

        setAvatarError(null)
        setAvatarFile(file)

        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current)
        }

        const preview = URL.createObjectURL(file)
        previewUrlRef.current = preview
        setAvatarPreview(preview)
    }

    const handleSubmit = form.handleSubmit(async (values) => {
        try {
            let avatarUrl: string | undefined = undefined

            // Chỉ upload lại avatar khi người dùng thực sự chọn ảnh mới.
            if (avatarFile) {
                const uploadResponse = await uploadAvatarMutation.mutateAsync({ file: avatarFile })
                avatarUrl = uploadResponse.data.url
            }

            const response = await updateProfileMutation.mutateAsync({
                userName: values.userName,
                ...(avatarUrl ? { avatarUrl } : {}),
            })

            // Đồng bộ cache profile của chính mình + trang hồ sơ đang xem.
            await queryClient.invalidateQueries({ queryKey: [UsersQueryKey.GET_PROFILE] })
            await queryClient.invalidateQueries({
                queryKey: [UsersQueryKey.GET_USER_PROFILE, userId],
            })

            // Cập nhật store để header/avatar hiển thị ngay thay đổi.
            const updated = response.data
            if (updated) {
                setProfile({
                    id: updated.id,
                    userName: updated.userName,
                    email: updated.email,
                    avatarUrl: updated.avatarUrl,
                    createdAt: updated.createdAt,
                })
            }

            toast.add({ title: response.message, type: 'success' })
            onOpenChange(false)
        } catch (error) {
            const apiError = error as { response?: { data?: { message?: string } } }
            toast.add({
                title: apiError?.response?.data?.message ?? 'Có lỗi xảy ra',
                type: 'error',
            })
        }
    })

    const isPending = form.formState.isSubmitting || updateProfileMutation.isPending

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Cập nhật thông tin tài khoản</DialogTitle>
                    <DialogDescription>
                        Thay đổi ảnh đại diện và tên người dùng của bạn.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {/* Avatar */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="relative">
                            <Avatar className="size-24">
                                <AvatarImage src={avatarPreview} alt={currentUserName} />
                                <AvatarFallback>
                                    <FaRegUser className="size-10" />
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                type="button"
                                size="icon-sm"
                                variant="secondary"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isPending}
                                aria-label="Đổi ảnh đại diện"
                                className="absolute -bottom-1 -right-1 rounded-full"
                            >
                                <Pencil />
                            </Button>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={ACCEPTED_TYPES.join(',')}
                            className="hidden"
                            onChange={handleAvatarChange}
                        />

                        {avatarError ? (
                            <p className="text-xs text-destructive">{avatarError}</p>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                JPG, PNG hoặc WEBP. Tối đa {MAX_IMAGE_SIZE_MB}MB.
                            </p>
                        )}
                    </div>

                    {/* UserName */}
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-profile-username">Tên người dùng</Label>
                        <div className="relative">
                            <User className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id="edit-profile-username"
                                className="pl-8"
                                autoComplete="username"
                                aria-invalid={Boolean(form.formState.errors.userName)}
                                disabled={isPending}
                                {...form.register('userName')}
                            />
                        </div>
                        {form.formState.errors.userName ? (
                            <p className="text-xs text-destructive">
                                {form.formState.errors.userName.message}
                            </p>
                        ) : null}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isPending}
                        >
                            Hủy
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending && <LoaderCircle className="animate-spin" />}
                            Lưu thay đổi
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
