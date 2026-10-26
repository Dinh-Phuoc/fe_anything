'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMediaQuery } from 'react-responsive'

import { useTour } from '@/components/ui/tour'
import { TourName } from '@/interfaces/tourContext'
import {
    useGetTourSettings,
    useUpdateTourSettings,
} from '@/lib/api/user-settings/userSettingsQuery'
import useProfileStore from '@/stores/useProfileStore'

import { StartRateWelcomeDialog } from './StartRateWelcomeDialog'

interface StartRateFlowProps {
    children?: React.ReactNode
}

/** Delay nhỏ để Dialog đóng/unmount xong rồi tour mới hiện lên (tránh overlap 2 overlay). */
const TOUR_START_DELAY_MS = 220

/**
 * StartRateFlow — luồng "start-rate" cho lần đầu đăng nhập.
 *
 *  1. Đọc setting `hasCompletedStartRateTour` từ BE.
 *  2. Nếu chưa hoàn tất -> hiện dialog chào mừng.
 *  3. Khi user đồng ý:
 *     - mobile (<768px) -> chuyển tới route /inbox
 *     - tablet/desktop   -> bắt đầu tour START_RATE hướng ánh mắt vào khung RateChat
 *  4. Đánh dấu `hasCompletedStartRateTour = true` khi user đóng dialog (đồng ý hoặc bỏ qua)
 *     để dialog chỉ hiện một lần.
 */
export function StartRateFlow({ children }: StartRateFlowProps) {
    const router = useRouter()
    const tour = useTour()
    const profile = useProfileStore((state) => state.profile)

    const { data: tourSettingsData, isSuccess } = useGetTourSettings()
    const updateTourSettings = useUpdateTourSettings()

    const isMobile = useMediaQuery({ maxWidth: 767 })

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const tourStartedRef = useRef(false)

    const hasCompletedStartRate = tourSettingsData?.data?.hasCompletedStartRateTour ?? false

    // Mở dialog khi đã tải xong setting, user đã đăng nhập và chưa hoàn tất start-rate.
    useEffect(() => {
        if (!isSuccess) return
        if (!profile) return
        if (hasCompletedStartRate) return

        setIsDialogOpen(true)
    }, [isSuccess, profile, hasCompletedStartRate])

    /**
     * Đánh dấu start-rate đã hoàn tất.
     * Dùng mutateAsync để chờ BE trả lời rồi mới điều hướng / bắt đầu tour.
     */
    const completeStartRate = async (onCompleted?: () => void) => {
        try {
            await updateTourSettings.mutateAsync({
                hasCompletedStartRateTour: true,
            })
        } catch {
            // Lỗi đã được hiển thị qua mutationCache của react-query -> giữ dialog mở.
            return
        }

        onCompleted?.()
    }

    const handleAgree = () => {
        completeStartRate(() => {
            setIsDialogOpen(false)

            if (isMobile) {
                router.push('/inbox/ai')
                return
            }

            // Tablet/desktop: hướng ánh mắt user vào khung chat RateChat.
            if (tourStartedRef.current) return
            tourStartedRef.current = true

            setTimeout(() => {
                tour.start(TourName.START_RATE)
            }, TOUR_START_DELAY_MS)
        })
    }

    const handleSkip = () => {
        setIsDialogOpen(false)
        // Vẫn đánh dấu hoàn tất để dialog không hiện lại ở lần truy cập sau.
        completeStartRate()
    }

    return (
        <>
            {children}
            <StartRateWelcomeDialog
                open={isDialogOpen}
                onOpenChange={(open) => {
                    if (open) {
                        setIsDialogOpen(true)
                        return
                    }
                    handleSkip()
                }}
                onAgree={handleAgree}
                isPending={updateTourSettings.isPending}
            />
        </>
    )
}
