import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { cn } from '@/lib/utils'
import { CustomQueryClientProvider } from '@/lib/api/CustomQueryClientProvider'
import CsrfTokenProvider from '@/components/layout/CsrfTokenProvider'
import { Toaster } from '@/components/ui/toast'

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
            <body>
                <CustomQueryClientProvider>
                    <CsrfTokenProvider>
                        <ThemeProvider>{children}</ThemeProvider>
                        <Toaster />
                    </CsrfTokenProvider>
                </CustomQueryClientProvider>
            </body>
        </html>
    )
}
