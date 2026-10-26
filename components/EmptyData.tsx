import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import { Empty, EmptyContent, EmptyDescription } from './ui/empty'
import { cn } from 'cn'

export default function EmptyData({
    description,
    className,
    contentClassName,
    lottieClassName,
    descriptionClassName,
}: {
    description: React.ReactNode
    className?: string
    contentClassName?: string
    lottieClassName?: string
    descriptionClassName?: string
}) {
    return (
        <Empty className={cn('bg-white', className)}>
            <EmptyContent className={cn('gap-0', contentClassName)}>
                <DotLottieReact
                    src="/dynamic/no_result_found.lottie"
                    loop
                    autoplay
                    className={lottieClassName}
                />
                <EmptyDescription className={cn(descriptionClassName)}>
                    {description}
                </EmptyDescription>
            </EmptyContent>
        </Empty>
    )
}
