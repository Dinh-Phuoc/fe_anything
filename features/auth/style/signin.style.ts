import { cn } from "@/lib/utils"

export const signInRoot = cn("flex h-full flex-col px-3 md:px-7 lg:px-14")

export const inputWrapper = cn("relative mt-2 w-[100%] md:w-full")

export const signInSwitchModeTrigger = cn(
  "font-semibold text-foreground underline-offset-4 hover:underline"
)

export const signInHeading = cn("font-display mt-7 text-3xl font-semibold")

export const signInEmailIcon = cn(
  "pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
)

export const signInEmailInput = cn("h-12 rounded-md bg-transparent pl-11")

export const signInSuccessMessage = cn(
  "text-success flex items-center gap-2 text-sm"
)

export const signInAgreementNotice = cn(
  "mt-8 max-w-sm text-xs leading-5 text-muted-foreground"
)
