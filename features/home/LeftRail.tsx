'use client'
import useProfileStore from '@/stores/useProfileStore'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

export function LeftRail() {
    const profile = useProfileStore((state) => state.profile)
    const searchParams = useSearchParams()
    const activeTab = searchParams.get('tab')

    const links = [
        {
            icon: '◎',
            label: 'Bài đánh giá của tôi',
            key: 'posts',
            link: `/connoisseur/${profile?.id}?tab=posts`,
            tone: 'text-brand',
        },
        {
            icon: '♥',
            label: 'Bài đánh giá đã lưu',
            key: 'bookmarks',
            link: `/connoisseur/${profile?.id}?tab=bookmarks`,
            tone: 'text-teal',
        },
    ]

    return (
        <aside className="hidden lg:block w-full sticky top-18">
            <div className=" space-y-2 ">
                <Link
                    href={`/connoisseur/${profile?.id}`}
                    className="flex items-center gap-3 rounded-xl p-3 bg-white border border-sand w-full h-full justify-start"
                >
                    <ProfileAvatar
                        avatarUrl={profile?.avatarUrl}
                        userName={profile?.userName}
                        extra={
                            <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                                {profile?.email}
                            </span>
                        }
                        rootClassName="size-11 shrink-0 rounded-full object-cover"
                    />
                </Link>
                <div className="bg-white rounded-xl p-2 border border-sand">
                    {links.map((l) => (
                        <Link
                            key={l.label}
                            className={cn(
                                'hover:bg-black/5 flex w-full items-center gap-3 rounded-md px-3 py-2.5 cursor-pointer text-sm font-medium',
                                activeTab === l.key && 'bg-black/5',
                            )}
                            href={l.link}
                        >
                            <span className={l.tone}>{l.icon}</span> {l.label}
                        </Link>
                    ))}
                </div>

                {/* <SuggestionsRail /> */}
            </div>
        </aside>
    )
}
