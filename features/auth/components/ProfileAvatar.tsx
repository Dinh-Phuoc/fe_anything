import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import useProfileStore from '@/stores/useProfileStore'
import { ButtonProps } from '@base-ui/react/button'

interface ProfileAvatarProps extends ButtonProps {
    isOwn?: boolean
    userId?: string
}

export default function ProfileAvatar({ userId, isOwn = true, ...props }: ProfileAvatarProps) {
    const profile = useProfileStore((state) => state.profile)
    const { data: profileData } = useGetProfile({ userId, options: { enabled: isOwn } })

    if (!profileData) return null

    return (
        <Button variant="ghost" className="rounded-full" size="icon-lg" {...props}>
            <Avatar className="h-10 w-10">
                <AvatarImage src={profile?.avatarUrl ?? ''} />
                <AvatarFallback>{profile?.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
        </Button>
    )
}
