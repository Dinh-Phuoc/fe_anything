import { MAX_IMAGE_SIZE_MB } from '@/features/create-post/postInterface'
import imageCompression from 'browser-image-compression'

export async function compressImage(file: File): Promise<File> {
    if (!file.type.startsWith('image/')) {
        throw new Error('File không phải là ảnh hợp lệ.')
    }

    return imageCompression(file, {
        maxSizeMB: MAX_IMAGE_SIZE_MB,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: file.type,
    })
}
