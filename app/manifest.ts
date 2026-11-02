import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'RateAnything',
        short_name: 'RateAnything',
        description: 'Đánh giá mọi thứ',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#000000',
        lang: 'vi',
        icons: [
            { src: '/icons/minilogo.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/minilogo.png', sizes: '512x512', type: 'image/png' },
            {
                src: '/icons/minilogo.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
            },
        ],
    }
}
