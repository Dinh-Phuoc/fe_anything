import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useGetProfile } from '@/lib/api/users/usersQuery'
import { Profile } from '@/stores/useProfileStore'
import { ButtonProps } from '@base-ui/react/button'
import { useEffect, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

interface ProfileAvatarProps extends ButtonProps {
    userId: string
    onlyAvatar?: boolean
    extra?: React.ReactNode
}

export default function ProfileAvatar({
    userId,
    onlyAvatar = false,
    extra,
    ...props
}: ProfileAvatarProps) {
    const [profile, setProfile] = useState<Profile | null>(null)
    const { data: profileData, isLoading: isLoadingProfile } = useGetProfile({
        userId,
    })

    useEffect(() => {
        if (profileData?.data) setProfile(profileData.data)
    }, [profileData])

    return (
        <div className="flex gap-2">
            <Button variant="ghost" className="rounded-full w-10 h-10" size="lg" {...props}>
                <Avatar className="h-10 w-10">
                    <AvatarImage src={profile?.avatarUrl} alt={profile?.fullName} />
                    <AvatarFallback>{profile?.fullName.charAt(0)}</AvatarFallback>
                </Avatar>
            </Button>
            {!onlyAvatar && (
                <div className="flex flex-col items-start justify-center">
                    <p className="text-sm font-semibold text-black truncate max-w-[200px]">
                        {isLoadingProfile ? (
                            <Skeleton className="h-[20px] w-[150px]" />
                        ) : (
                            profile?.fullName
                        )}
                    </p>
                    {extra}
                </div>
            )}
        </div>
    )
}
