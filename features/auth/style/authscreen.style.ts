import { cn } from '@/lib/utils'

// Top-level layout
export const authMain = cn(
    'bg-background sm:h-[640px] max-sm:pt-3 lg:grid lg:place-items-center sm:rounded-lg border border-border bg-card overflow-hidden',
)

export const authShell = cn(
    'shadow-auth mx-auto min-h-[100dvh] sm:min-h-0 sm:h-full w-full max-w-6xl max-w-[1024px]',
    'grid grid-cols-12 overflow-hidden ',
)

// Story (left) panel
export const authStoryPanel = cn(
    'border-spot-foreground text-spot-foreground col-span-4 min-h-0 bg-black',
    'border-b lg:h-full lg:border-x lg:border-b-0',
    'hidden sm:block',
)

export const authStorySwiper = cn('h-52 sm:h-64 md:h-full lg:h-full')

export const authStorySlide = cn(
    'flex h-full flex-col items-center justify-center gap-6 overflow-hidden',
    'p-7 sm:p-10 lg:p-12',
)

export const authStoryTitle = cn(
    'font-display max-w-sm text-center text-4xl leading-tight font-semibold text-white sm:text-5xl',
)

export const authStorySpinIcon = cn(
    'animate-spin-slow absolute right-7 bottom-5 size-16 opacity-90',
    'sm:right-10 sm:bottom-10 sm:size-24 lg:right-12 lg:bottom-12 lg:size-32',
)

export const authStoryStaticIcon = cn(
    'absolute right-7 bottom-5 size-16 opacity-90',
    'sm:right-10 sm:bottom-10 sm:size-24 lg:right-12 lg:bottom-12 lg:size-32',
)

// Forms (right) column
export const authFormsColumn = cn(
    'col-span-12 min-h-0 h-full flex-1 bg-card sm:col-span-6 lg:h-full',
)

// Side aside
export const authAside = cn('col-span-2 flex border-l border-border', 'hidden sm:block')

export const homeButton = cn(
    'flex h-28 w-[100%] flex-col items-center justify-center',
    'rounded-md text-sm transition-colors',
)

export const authModeNav = cn('flex flex-1 flex-col justify-center gap-3')

export const authModeButtonClass = (
    activeMode: 'sign-in' | 'sign-up',
    itemMode: 'sign-in' | 'sign-up',
) =>
    cn(
        'relative flex h-28 flex-col items-center justify-center gap-3',
        'rounded-md text-sm transition-colors',
        activeMode === itemMode ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
    )

export const authModeIndicator = cn('absolute left-0 h-14 w-1 rounded-l-full bg-primary')

export const authMonoCaption = cn(
    'pb-8 text-center text-[10px] tracking-[0.18em] text-muted-foreground uppercase',
)
