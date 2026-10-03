import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ComponentProps, memo } from 'react'
import { cn } from 'cn'
import { FaRegUser } from 'react-icons/fa'

interface ProfileAvatarProps extends ComponentProps<typeof Button> {
    avatarUrl: string
    userName: string
    onlyAvatar?: boolean
    rootClassName?: string
    avatarClassName?: string
    extra?: React.ReactNode
    afterName?: React.ReactNode
    extraClassName?: string
}

function ProfileAvatar({
    userName,
    avatarUrl,
    onlyAvatar = false,
    extra,
    afterName,
    rootClassName,
    avatarClassName,
    extraClassName,
}: ProfileAvatarProps) {
    return (
        <div className={cn('flex gap-2 items-center', rootClassName)}>
            <Avatar className={cn('h-10 w-10 rounded-full shrink-0', avatarClassName)}>
                <AvatarImage src={avatarUrl} alt={userName} />
                <AvatarFallback>
                    <FaRegUser className="size-5" />
                </AvatarFallback>
            </Avatar>
            {!onlyAvatar && (
                <div className={cn('flex flex-col items-start justify-center', extraClassName)}>
                    <div className="flex items-baseline gap-2">
                        <p
                            className={cn(
                                'text-sm font-semibold text-black truncate max-w-[200px]',
                            )}
                        >
                            {userName}
                        </p>
                        {afterName}
                    </div>

                    {extra}
                </div>
            )}
        </div>
    )
}

export default memo(ProfileAvatar)
