import { toast } from '@/components/ui/toast'

export async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text)
        toast.add({
            title: 'Đã sao chép văn bản vào clipboard',
            type: 'success',
        })
        return true
    } catch {
        toast.add({
            title: 'Xảy ra lỗi khi sao chép',
            description: 'Vui lòng thử lại',
            type: 'destructive',
        })
        return false
    }
}
