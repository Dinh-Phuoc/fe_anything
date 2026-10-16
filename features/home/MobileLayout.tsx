import { Home, MessageCircle, Plus } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs'
import { mobileLayout, mobileLayoutTabsList, tabTrigger } from '@/features/home/style'
import useProfileStore from '@/stores/useProfileStore'
import { useMemo } from 'react'
import ProfileAvatar from '../auth/components/ProfileAvatar'
import { BiBell } from 'react-icons/bi'
import NewsFeed from '../news-feed/pages/NewsFeed'
import { usePathname, useRouter } from 'next/navigation'
import { SiteHeader } from './SiteHeader'

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const profile = useProfileStore((state) => state.profile)
    const router = useRouter()
    const pathname = usePathname()

    const MobileLayoutTabs = useMemo(() => {
        return [
            {
                value: '/',
                icon: <Home className="size-6" />,
                component: <NewsFeed />,
            },
            {
                value: '/inbox',
                icon: <MessageCircle className="size-6" />,
                component: <MessageCircle />,
            },
            {
                value: 'create',
                icon: <Plus className="size-6" />,
                component: <Plus />,
            },
            {
                value: 'notification',
                icon: <BiBell className="size-6" />,
                component: <BiBell />,
            },
            {
                value: 'profile',
                icon: (
                    <ProfileAvatar
                        avatarUrl={profile?.avatarUrl}
                        userName={profile?.userName}
                        onlyAvatar={true}
                    />
                ),
            },
        ]
    }, [profile])

    const handleChangeTab = (event) => {
        router.push(event)
    }
    return (
        <Tabs className={mobileLayout} value={pathname} onValueChange={handleChangeTab}>
            <SiteHeader />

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
