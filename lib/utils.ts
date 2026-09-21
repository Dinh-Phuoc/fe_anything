export { cn } from 'cn'

export function getCookie(name: string): string | undefined {
    if (typeof document === 'undefined') return undefined

    const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))

    if (!match) return undefined

    return decodeURIComponent(match.split('=').slice(1).join('='))
}
