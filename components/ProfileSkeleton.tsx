import { Skeleton } from '@/components/ui/skeleton'

interface ProfileHeaderSkeletonProps {
    /** Hiển thị skeleton cho nút Theo dõi (khi xem profile người khác) */
    showFollowButton?: boolean
}

export default function ProfileSkeleton({ showFollowButton = true }: ProfileHeaderSkeletonProps) {
    return (
        <div className="relative flex flex-col items-center gap-2 text-center bg-white border p-4">
            {/* Header: userName */}
            <div className="flex items-center justify-between w-full">
                <div className="w-8" />
                <div className="flex justify-center items-center w-full">
                    <Skeleton className="h-6 w-32" />
                </div>
                <div className="w-8" />
            </div>

            <div className="flex items-center gap-4">
                {/* Avatar */}
                <Skeleton className="size-16 rounded-full" />

                {/* Stats */}
                <div className="flex gap-6">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5">
                            <Skeleton className="h-5 w-8" />
                            <Skeleton className="h-3 w-16" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Follow Button */}
            {showFollowButton && <Skeleton className="h-9 w-full max-w-xs mt-2 rounded-md" />}
        </div>
    )
}
