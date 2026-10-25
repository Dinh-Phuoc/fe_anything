import { cn } from 'cn'
import { Skeleton } from './ui/skeleton'

interface ProfileSkeletonProps {
    /** Hiển thị skeleton nút sửa (chỉ khi xem trang của chính mình). */
    isOwnProfile?: boolean
    /** Hiển thị skeleton nút theo dõi (chỉ khi xem trang người khác và đã đăng nhập). */
    showFollowButton?: boolean
    /** Hiển thị skeleton nút đăng xuất (chỉ hiện trên mobile). */
    showLogoutButton?: boolean
}

/** Kích thước giả lập theo đúng nội dung thật: số liệu (font-bold) + nhãn (text-xs). */
const STATS = [
    { key: 'followers', valueWidth: 'w-8', labelWidth: 'w-20' },
    { key: 'following', valueWidth: 'w-8', labelWidth: 'w-20' },
    { key: 'posts', valueWidth: 'w-6', labelWidth: 'w-12' },
]

export default function ProfileSkeleton({
    isOwnProfile = false,
    showFollowButton = false,
    showLogoutButton = false,
}: ProfileSkeletonProps) {
    return (
        <div className="relative flex flex-col items-center gap-4 text-center bg-white rounded-lg border p-4">
            {/* Avatar + nút sửa */}
            <div className="relative">
                <Skeleton className="size-24 rounded-full" />

                {isOwnProfile && (
                    <Skeleton className="absolute -bottom-1 -right-1 size-7 rounded-full" />
                )}
            </div>

            {/* Tên người dùng */}
            <div className="flex flex-col items-center gap-1">
                <Skeleton className="h-7 w-40" />
            </div>

            {/* Stats */}
            <div className="flex gap-6">
                {STATS.map((stat) => (
                    <div key={stat.key} className="flex flex-col items-center">
                        <Skeleton className={cn('h-6', stat.valueWidth)} />
                        <Skeleton className={cn('h-4', stat.labelWidth)} />
                    </div>
                ))}
            </div>

            {/* Nút theo dõi */}
            {showFollowButton && <Skeleton className="h-8 w-full max-w-xs" />}

            {/* Nút đăng xuất */}
            {showLogoutButton && <Skeleton className="absolute right-3 top-3 size-8 rounded-lg" />}
        </div>
    )
}
