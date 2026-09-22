import { SiteHeader } from '@/features/home/SiteHeader'
import { LeftRail } from '@/features/home/LeftRail'
import { RightRail } from '@/features/home/RaightRail'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Rate Anything — Đánh giá mọi trải nghiệm của bạn',
    description:
        'Đăng và khám phá đánh giá thật về nhà hàng, khách sạn và điểm đến, kèm ảnh, bình luận',
    openGraph: {
        title: 'Rate Anything — Đánh giá mọi trải nghiệm của bạn',
        description:
            'Đăng và khám phá đánh giá thật về nhà hàng, khách sạn và điểm đến, kèm ảnh, bình luận',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
    },
}

export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-cream text-ink min-h-screen font-sans antialiased">
            <SiteHeader />
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-6 lg:grid-cols-[220px_minmax(0,1fr)_280px]">
                <LeftRail />
                {children}
                <RightRail />
            </div>
        </div>
    )
}
