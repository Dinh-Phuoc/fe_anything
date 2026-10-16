import { cn } from 'cn'

export const siteHeaderWrapper = cn(
    'sticky',
    'top-0 ',
    'z-20 ',
    'border-b ',
    'bg-white ',
    'flex max-lg:w-full',
    'items-center ',
    'justify-center sm:justify-between',
    'p-3',
    'mx-auto',
    'max-w-[1500px]',
)

export const mobileLayout = cn(
    'w-full',
    'bg-cream',
    'h-[100dvh]',
    'text-ink',
    'min-h-screen',
    'font-sans',
    'antialiased',
    'relative',
    'gap-0',
)

export const mobileLayoutTabsList = cn(
    'w-full bg-white fixed bottom-0',
    'flex border-t',
    'items-center',
    'justify-around',
    '!h-16 py-2',
)

export const tabTrigger = cn('px-0 py-3 h-10 rounded-full data-active:bg-[#9e9e9e4f]')
