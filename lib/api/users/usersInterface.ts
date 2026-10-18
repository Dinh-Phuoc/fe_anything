export interface User {
    Id: string
    UserName: string
    Email: string
    userName: string
    CreatedAt: string
}

export interface UserProfile {
    id: string
    userName: string
    email: string
    avatarUrl: string
    createdAt: string
    followersCount: number
    followingCount: number
    isFollowing: boolean
    postsCount: number
}

export interface FollowerUser {
    id: string
    userName: string
    avatarUrl: string
    isFollowing: boolean
}
