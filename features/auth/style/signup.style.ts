import { cn } from '@/lib/utils'

export const signUpRoot = cn('flex h-full flex-col px-3 md:px-7 lg:px-14 overflow-y-auto pb-6')

export const signUpSwitchModeTrigger = cn(
    'font-semibold text-foreground underline-offset-4 hover:underline',
)

export const signUpHeading = cn('font-display mt-6 text-3xl font-semibold')

export const signUpEmailIcon = cn(
    'pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground',
)

export const signUpEmailInput = cn('h-11 rounded-md bg-transparent pl-11')

export const signUpSuccessMessage = cn('text-success flex items-center gap-2 text-sm')
