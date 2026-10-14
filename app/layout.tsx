import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { cn } from '@/lib/utils'
import { CustomQueryClientProvider } from '@/lib/api/CustomQueryClientProvider'
import CsrfTokenProvider from '@/components/layout/CsrfTokenProvider'
import { Toaster } from '@/components/ui/toast'
import { TooltipProvider } from '@/components/ui/tooltip'
import TourProviderWrapper from '@/components/providers/TourProviderWrapper'
import { NotificationProvider } from '@/components/providers/NotificationProvider'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })

const fontMono = Geist_Mono({
    subsets: ['latin'],
    variable: '--font-mono',
})

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={cn('antialiased', fontMono.variable, 'font-sans', geist.variable)}
        >
            <body className="bg-gray-100">
                <CustomQueryClientProvider>
                    <CsrfTokenProvider>
                        <NotificationProvider>
                            <TourProviderWrapper>
                                <TooltipProvider>
                                    <ThemeProvider>{children}</ThemeProvider>
                                </TooltipProvider>
                            </TourProviderWrapper>
                        </NotificationProvider>
                        <Toaster />
                    </CsrfTokenProvider>
                </CustomQueryClientProvider>
            </body>
        </html>
    )
}
