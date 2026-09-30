import { config } from '@/configurations/config'

export interface CloudinaryUploadResult {
    url: string
    publicId: string
    width: number
    height: number
    format: string
    bytes: number
}

/**
 * Upload 1 file lên Cloudinary bằng unsigned upload preset.
 * Endpoint: https://api.cloudinary.com/v1_1/{cloudName}/image/upload
 *
 * Cần config trong .env:
 *   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=xxx
 *   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=xxx
 *
 * Trả về object { url, publicId, ... } hoặc throw nếu lỗi.
 */
export async function uploadToCloudinary(file: File): Promise<CloudinaryUploadResult> {
    const cloudName = config.CLOUDINARY_CLOUD_NAME
    const uploadPreset = config.CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
        throw new Error(
            'Cloudinary chưa được cấu hình. Vui lòng thêm NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME và NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET vào .env',
        )
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
    })

    if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        throw new Error(
            `Upload Cloudinary thất bại (${response.status}): ${errorText || response.statusText}`,
        )
    }

    const data = await response.json()

    return {
        url: data.secure_url as string,
        publicId: data.public_id as string,
        width: data.width as number,
        height: data.height as number,
        format: data.format as string,
        bytes: data.bytes as number,
    }
}

/**
 * Upload tuần tự nhiều file lên Cloudinary.
 * Dừng và trả về kết quả hiện tại nếu 1 file lỗi.
 */
export async function uploadMultipleToCloudinary(
    files: File[],
    onProgress?: (current: number, total: number) => void,
): Promise<CloudinaryUploadResult[]> {
    const results: CloudinaryUploadResult[] = []

    for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const result = await uploadToCloudinary(file)
        results.push(result)
        onProgress?.(i + 1, files.length)
    }

    return results
}
