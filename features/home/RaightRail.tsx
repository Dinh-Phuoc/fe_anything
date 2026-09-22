import { suggestions } from '@/lib/feed-data'

export function RightRail() {
    return (
        <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
                <div className="border-sand rounded-2xl border bg-card p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <p className="font-display font-semibold">Gợi ý cho bạn</p>
                        <button className="text-brand text-xs font-medium">Xem tất cả</button>
                    </div>
                    <div className="space-y-3">
                        {suggestions.map((s) => (
                            <div key={s.name} className="flex items-center gap-3">
                                <img
                                    src={s.avatar}
                                    alt={s.name}
                                    width={512}
                                    height={512}
                                    loading="lazy"
                                    className="size-10 shrink-0 rounded-full object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{s.name}</p>
                                    <p className="text-subtle truncate text-xs">{s.note}</p>
                                </div>
                                <button className="border-sand hover:bg-sand rounded-lg border px-3 py-1.5 text-xs font-semibold">
                                    Theo dõi
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-sand/60 rounded-2xl p-4">
                    <p className="text-subtle text-xs leading-relaxed">
                        © 2026 Atlas — dành cho những người yêu thích ăn ngon, ở đẹp và đi xa.
                    </p>
                </div>
            </div>
        </aside>
    )
}
