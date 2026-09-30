import { LeftRail } from '@/features/home/LeftRail'
import { RightRail } from '@/features/home/RaightRail'
import { SiteHeader } from '@/features/home/SiteHeader'

export default function MainLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-cream text-ink min-h-screen font-sans antialiased">
            <SiteHeader />
            <div className="mx-auto container bg-gray-100">
                <div className="relative grid grid-cols-1 sm:gap-6 sm:px-5 sm:py-6 lg:grid-cols-[220px_minmax(0,1fr)_280px]">
                    <LeftRail />
                    {children}
                    <RightRail />
                </div>
            </div>
        </div>
    )
}
