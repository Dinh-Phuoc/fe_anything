import { currentUser, trending } from '@/lib/feed-data'

const links = [
    { icon: '◎', label: 'Bài đánh giá của tôi', tone: 'text-brand' },
    { icon: '♥', label: 'Địa điểm đã lưu', tone: 'text-teal' },
    { icon: '✦', label: 'Đang theo dõi', tone: 'text-brand' },
    { icon: '☰', label: 'Danh sách đã lưu', tone: 'text-subtle' },
]

export function LeftRail() {
    return (
        <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-1">
                <div className="flex items-center gap-3 rounded-xl p-2">
                    <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        width={512}
                        height={512}
                        loading="lazy"
                        className="size-11 shrink-0 rounded-full object-cover"
                    />
                    <div>
                        <p className="text-sm leading-tight font-semibold">{currentUser.name}</p>
                        <p className="text-subtle text-xs">{currentUser.role}</p>
                    </div>
                </div>
                <div className="bg-sand my-2 h-px" />
                {links.map((l) => (
                    <button
                        key={l.label}
                        className="hover:bg-sand flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium"
                    >
                        <span className={l.tone}>{l.icon}</span> {l.label}
                    </button>
                ))}
                <div className="bg-sand my-2 h-px" />
                <div className="px-3 py-2">
                    <p className="text-subtle mb-2 text-xs font-semibold tracking-wider uppercase">
                        Đang thịnh hành
                    </p>
                    {trending.map((t) => (
                        <button
                            key={t}
                            className="text-ink hover:text-brand block px-2 py-1.5 text-sm"
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>
        </aside>
    )
}
