export { cn } from 'cn'

export function getCookie(name: string): string | undefined {
    if (typeof document === 'undefined') return undefined

    const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))

    if (!match) return undefined

    return decodeURIComponent(match.split('=').slice(1).join('='))
}

export async function computeFileHash(file: File): Promise<string> {
    const buffer = await file.arrayBuffer()
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function formatQueryKey(args: string[]): string[] {
    const finalKey = args.filter((arg) => arg !== undefined && arg !== null && arg !== '')
    return finalKey
}
