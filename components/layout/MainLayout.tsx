'use client'
import { LeftRail } from '@/features/home/LeftRail'
import MobileLayout from '@/features/home/MobileLayout'
import { SiteHeader } from '@/features/home/SiteHeader'
import { RateChat } from '@/features/rate-chat/pages/RateChat'
import { StartRateFlow } from '@/features/start-rate/StartRateFlow'
import { cn } from 'cn'
import { useMediaQuery } from 'react-responsive'

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const isMobile = useMediaQuery({ maxWidth: 767 })
    const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1023 })

    // if (profileLoading || !profile) {
    //     return (
    //         <div className="flex h-screen items-center justify-center">
    //             <Logo />
    //         </div>
    //     )
    // }

    return (
        <StartRateFlow>
            {isMobile ? (
                <MobileLayout>{children}</MobileLayout>
            ) : (
                <div className="bg-cream text-ink min-h-screen font-sans antialiased">
                    <SiteHeader />

                    <div className="mx-auto max-w-[1500px]">
                        <div
                            className={cn(
                                'relative grid xl:grid-cols-[1fr_minmax(0,700px)_1fr] gap-3 p-3',
                                isTablet
                                    ? 'grid-cols-[1fr_minmax(0,350px)]'
                                    : 'grid-cols-[1fr_minmax(0,400px)_1fr]',
                            )}
                        >
                            {!isTablet && (
                                <div className="min-w-0">
                                    <LeftRail />
                                </div>
                            )}

                            <main className="min-w-0 w-full">{children}</main>

                            <aside className="min-w-0">
                                <RateChat />
                            </aside>
                        </div>
                    </div>
                </div>
            )}
        </StartRateFlow>
    )
}
