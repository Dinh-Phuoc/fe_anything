import { cn } from 'cn'
import { Card, CardContent } from './ui/card'
import { Skeleton } from './ui/skeleton'
import { AvatarTextSkeleton } from './AvatarTextSkeleton'

interface PostSkeletonProps {
    classNames?: string
    quantity?: number
}
export default function PostSkeleton({ classNames, quantity = 1 }: PostSkeletonProps) {
    return (
        <div className="flex flex-col mb-0 gap-3">
            {Array.from({ length: quantity }).map((_, index) => (
                <Card className={cn('w-full', classNames)} key={index}>
                    <AvatarTextSkeleton rootClassName="px-3" />
                    <CardContent>
                        <Skeleton className="aspect-video w-full" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
