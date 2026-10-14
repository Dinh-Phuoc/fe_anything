import { cn } from 'cn'
import { Skeleton } from './ui/skeleton'

interface AvatarTextSkeletonProps {
    length?: number
    rootClassName?: string
    itemClassName?: string
}

export const AvatarTextSkeleton = ({
    length = 1,
    rootClassName,
    itemClassName,
}: AvatarTextSkeletonProps) => {
    return (
        <div className={cn('flex flex-col gap-4', rootClassName)}>
            {Array.from({ length }).map((_, index) => (
                <div key={index} className={cn('flex items-center gap-4', itemClassName)}>
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-[250px]" />
                        <Skeleton className="h-4 w-[200px]" />
                    </div>
                </div>
            ))}
        </div>
    )
}
