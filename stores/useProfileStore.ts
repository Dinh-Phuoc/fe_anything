import { create } from 'zustand'

export interface Profile {
    id: string
    fullName: string
    email: string
    avatarUrl?: string
    createdAt: string
}

export interface useProfileState {
    profile: Profile | null
    isOnline: boolean
}

export interface useProfileAction {
    // Cho phép truyền null để clear profile khi logout / request /profile trả 401
    setProfile: (profile: Profile | null) => void
    setIsOnline: (isOnline: boolean) => void
}

const initialState = {
    profile: null,
    isOnline: false,
}

const useProfileStore = create<useProfileState & useProfileAction>((set) => {
    return {
        ...initialState,
        setProfile: (profile: Profile | null) => {
            set({ profile })
        },
        setIsOnline: (isOnline: boolean) => {
            set({ isOnline })
        },
    }
})

export default useProfileStore
