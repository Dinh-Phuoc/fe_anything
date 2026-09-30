'use client'

import { Button } from '@/components/ui/button'
import useProfileStore from '@/stores/useProfileStore'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import AuthRequired from '@/components/AuthRequired'
import { useState } from 'react'
import CreatePostDialog from '../create-post/CreatePostDialog'

export function ReviewComposer() {
    const profile = useProfileStore((state) => state.profile)
    const [open, setOpen] = useState(false)

    return (
        <>
            <section className="sm:border-sand mb-2 sm:rounded-2xl sm:border bg-card p-4">
                <div className="flex gap-3 items-center">
                    {profile && (
                        <ProfileAvatar
                            avatarUrl={profile.avatarUrl}
                            fullName={profile.fullName}
                            onlyAvatar
                        />
                    )}
                    <div className="flex-1">
                        {/* Khi click nếu chưa đăng nhập thì redirect đến trang login,
                            nếu đã đăng nhập thì mở dialog tạo post. */}
                        <AuthRequired onAction={() => setOpen(true)}>
                            {(handleClick) => (
                                <Button
                                    variant="ghost"
                                    className="w-full bg-black/2 cursor-pointer h-10"
                                    size="lg"
                                    style={{ justifyContent: 'flex-start' }}
                                    onClick={handleClick}
                                >
                                    <p className="text-black/50">Đánh giá ngày hôm nay của bạn</p>
                                </Button>
                            )}
                        </AuthRequired>
                    </div>
                </div>
            </section>
            {open && <CreatePostDialog open={open} onOpenChange={setOpen} />}
        </>
    )
}
