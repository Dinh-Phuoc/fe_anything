'use client'
import useProfileStore from '@/stores/useProfileStore'
import { useRouter } from 'next/navigation'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import { SuggestionsRail } from './SuggestionsRail'
import Link from 'next/link'

const links = [
    { icon: '◎', label: 'Bài đánh giá của tôi', link: '/my-posts', tone: 'text-brand' },
    { icon: '♥', label: 'Bài đánh giá đã lưu', link: '/saved-posts', tone: 'text-teal' },
]

export function LeftRail() {
    const profile = useProfileStore((state) => state.profile)
    const router = useRouter()
    const handleClick = (link: string) => {
        router.push(link)
    }

    return (
        <aside className="hidden lg:block w-full sticky top-19">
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
                        <button
                            key={l.label}
                            className="hover:bg-black/5 flex w-full items-center gap-3 rounded-md px-3 py-2.5 cursor-pointer text-sm font-medium"
                            onClick={() => handleClick(l.link)}
                        >
                            <span className={l.tone}>{l.icon}</span> {l.label}
                        </button>
                    ))}
                </div>

                <SuggestionsRail />
            </div>
        </aside>
    )
}
