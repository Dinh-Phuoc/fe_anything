import { cn } from 'cn'
import { Card, CardContent } from './ui/card'
import { Skeleton } from './ui/skeleton'
import { AvatarTextSkeleton } from './AvatarTextSkeleton'

export default function PostSkeleton({ classNames }: { classNames?: string }) {
    return (
        <Card className={cn('w-full', classNames)}>
            <AvatarTextSkeleton classNames="px-3" />
            <CardContent>
                <Skeleton className="aspect-video w-full" />
            </CardContent>
        </Card>
    )
}
