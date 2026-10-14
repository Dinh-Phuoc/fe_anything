'use client'

import { TourProvider } from '@/components/ui/tour'
import { tours, TourName } from '@/interfaces/tourContext'
import {
    useUpdateTourSettings,
    useGetTourSettings,
} from '@/lib/api/user-settings/userSettingsQuery'

interface TourProviderWrapperProps {
    children: React.ReactNode
}

function TourProviderWrapper({ children }: TourProviderWrapperProps) {
    const { data: tourSettingsData } = useGetTourSettings()
    const updateTourSettings = useUpdateTourSettings()

    const handleTourComplete = (tourId: string) => {
        if (!tourSettingsData?.data) return

        const currentSettings = tourSettingsData.data

        if (tourId === TourName.CREATE_POST) {
            updateTourSettings.mutate({
                ...currentSettings,
                hasCompletedCreatePostTour: true,
            })
        }
        // Add other tour completions here as needed
    }

    return (
        <TourProvider tours={tours} onTourComplete={handleTourComplete}>
            {children}
        </TourProvider>
    )
}

export default TourProviderWrapper
