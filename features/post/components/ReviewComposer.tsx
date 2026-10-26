'use client'

import { Button } from '@/components/ui/button'
import useProfileStore from '@/stores/useProfileStore'
import ProfileAvatar from '../../auth/components/ProfileAvatar'
import AuthRequired from '@/components/AuthRequired'
import { useState } from 'react'
import CreatePostDialog from '../../create-post/CreatePostDialog'
import { useMediaQuery } from 'react-responsive'
import { useRouter } from 'next/navigation'

export function ReviewComposer() {
    const profile = useProfileStore((state) => state.profile)
    const isMobile = useMediaQuery({ maxWidth: 768 })
    const [open, setOpen] = useState(false)
    const router = useRouter()

    const handleOpenChange = () => {
        if (isMobile) {
            router.push('/create')
        } else {
            setOpen(true)
        }
    }

    return (
        <>
            <section className="sm:border-sand mb-2 max-md:mt-2 sm:rounded-2xl sm:border bg-card p-3">
                <div className="flex gap-3 items-center h-11">
                    {profile && (
                        <ProfileAvatar
                            avatarUrl={profile.avatarUrl}
                            userName={profile.userName}
                            onlyAvatar
                        />
                    )}
                    <div className="flex-1">
                        {/* Khi click nếu chưa đăng nhập thì redirect đến trang login,
                            nếu đã đăng nhập thì mở dialog tạo post. */}
                        <AuthRequired onAction={handleOpenChange}>
                            {(handleClick) => (
                                <Button
                                    variant="ghost"
                                    className="w-full bg-black/2 cursor-pointer h-10"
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
            {!isMobile && <CreatePostDialog open={open} onOpenChange={setOpen} />}
        </>
    )
}
