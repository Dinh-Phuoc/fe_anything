import { Home, MessageCircle, Plus } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs'
import { mobileLayout, mobileLayoutTabsList, tabTrigger } from '@/features/home/style'
import useProfileStore from '@/stores/useProfileStore'
import { useMemo } from 'react'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import { usePathname, useRouter } from 'next/navigation'
import { SiteHeader } from './SiteHeader'
import { NotificationBell } from '../notifications/NotificationBell'
import { Skeleton } from '@/components/ui/skeleton'
import { useShallow } from 'zustand/react/shallow'

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const { profile, profileLoading } = useProfileStore(
        useShallow((state) => ({
            profile: state.profile,
            profileLoading: state.profileLoading,
        })),
    )
    const router = useRouter()
    const pathname = usePathname()
    const isHome = pathname === '/'

    const MobileLayoutTabs = useMemo(() => {
        return [
            {
                value: '/',
                icon: <Home className="size-6" />,
            },
            {
                value: '/inbox',
                icon: <MessageCircle className="size-6" />,
            },
            {
                value: '/create',
                icon: <Plus className="size-6" />,
            },
            {
                value: '/notifications',
                icon: (
                    <NotificationBell
                        isDropdown={false}
                        isButton={false}
                        sizeIcon="size-6"
                        badgeClassName="-top-2 -right-2"
                    />
                ),
            },
            {
                value: profile ? `/connoisseur/${profile.id}` : 'loading',
                icon: (
                    <>
                        {profileLoading ? (
                            <Skeleton className="size-8 rounded-full" />
                        ) : (
                            <ProfileAvatar
                                avatarUrl={profile?.avatarUrl}
                                userName={profile?.userName}
                                onlyAvatar={true}
                            />
                        )}
                    </>
                ),
            },
        ]
    }, [profile, profileLoading])

    const handleChangeTab = (event) => {
        if (!event || event === 'loading') return

        router.push(event)
    }

    return (
        <Tabs className={mobileLayout} value={pathname} onValueChange={handleChangeTab}>
            {isHome && <SiteHeader />}

            <div className="w-full h-full">{children}</div>

            <TabsList className={mobileLayoutTabsList}>
                {MobileLayoutTabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className={tabTrigger}>
                        {tab.icon}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    )
}
