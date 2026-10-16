'use client'
import { LeftRail } from '@/features/home/LeftRail'
import MobileLayout from '@/features/home/MobileLayout'
import { SiteHeader } from '@/features/home/SiteHeader'
import { RateChat } from '@/features/rate-chat/pages/RateChat'
import useProfileStore from '@/stores/useProfileStore'
import { useMediaQuery } from 'react-responsive'

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const profile = useProfileStore((state) => state.profile)
    const isMobile = useMediaQuery({ maxWidth: 768 })

    if (isMobile) {
        return <MobileLayout>{children}</MobileLayout>
    }

    return (
        <div className="bg-cream text-ink min-h-screen font-sans antialiased">
            <SiteHeader />

            <div className="mx-auto max-w-[1500px]">
                <div className="relative grid md:grid-cols-[1fr_minmax(0,400px)_1fr] xl:grid-cols-[1fr_minmax(0,700px)_1fr] gap-3 p-3">
                    <div className="min-w-0">{profile && <LeftRail />}</div>

                    <main className="min-w-0 w-full">{children}</main>

                    <aside className="min-w-0">{profile && <RateChat />}</aside>
                </div>
            </div>
        </div>
    )
}
