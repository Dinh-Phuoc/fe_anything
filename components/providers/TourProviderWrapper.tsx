'use client'

import { TourProvider } from '@/components/ui/tour'
import { tours, TourName } from '@/interfaces/tourContext'
import { useUpdateTourSettings } from '@/lib/api/user-settings/userSettingsQuery'

interface TourProviderWrapperProps {
    children: React.ReactNode
}

function TourProviderWrapper({ children }: TourProviderWrapperProps) {
    const updateTourSettings = useUpdateTourSettings()

    const handleTourComplete = (tourId: string) => {
        if (tourId === TourName.CREATE_POST) {
            updateTourSettings.mutate({
                hasCompletedCreatePostTour: true,
            })
        }

        if (tourId === TourName.START_RATE) {
            updateTourSettings.mutate({
                hasCompletedStartRateTour: true,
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
