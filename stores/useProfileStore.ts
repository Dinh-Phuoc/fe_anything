import { create } from 'zustand'

export interface Profile {
    id: string
    fullName: string
    avatarUrl?: string
    createdAt: string
}

export interface useProfileState {
    profile: Profile | null
    isOnline: boolean
}

export interface useProfileAction {
    setProfile: (profile: Profile) => void
    setIsOnline: (isOnline: boolean) => void
}

const initialState = {
    profile: null,
    isOnline: false,
}

const useProfileStore = create<useProfileState & useProfileAction>((set) => {
    return {
        ...initialState,
        setProfile: (profile: Profile) => {
            set({ profile })
        },
        setIsOnline: (isOnline: boolean) => {
            set({ isOnline })
        },
    }
})

export default useProfileStore
