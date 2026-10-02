import type { Metadata } from 'next'
import MainLayout from '@/components/layout/MainLayout'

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

export default function HomeLayout({
    children,
    model,
}: {
    children: React.ReactNode
    model: React.ReactNode
}) {
    return (
        <MainLayout>
            {children} {model}
        </MainLayout>
    )
}
