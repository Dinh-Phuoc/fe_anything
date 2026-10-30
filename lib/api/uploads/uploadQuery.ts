import { useMutation } from '@tanstack/react-query'
import { UploadFileRequest, UploadResult } from './uploadInterface'
import { uploadApi } from './uploadApi'
import {
    ApiErrorResponse,
    createPayloadTooLargeError,
    UploadResponse,
} from '@/interfaces/responseInterfaces'
import { UploadQueryKey } from './uploadQueryKey'
import { computeFileHash } from '@/lib/utils'
import { compressImage } from '@/lib/utils/image-compression'
import { MAX_IMAGE_SIZE } from '@/features/create-post/postInterface'

export const useUploadSingle = () => {
    return useMutation<UploadResponse<UploadResult>, ApiErrorResponse, UploadFileRequest>({
        mutationKey: [UploadQueryKey.Single],
        mutationFn: (request) => {
            return handleUpload(
                request.file,
                (file): Promise<UploadResponse<UploadResult>> =>
                    uploadApi.uploadFile(file as File) as Promise<UploadResponse<UploadResult>>,
            ) as Promise<UploadResponse<UploadResult>>
        },
    })
}

export const useUploadMultiple = () => {
    return useMutation<UploadResponse<UploadResult[]>, ApiErrorResponse, File[]>({
        mutationKey: [UploadQueryKey.Multiple],

        mutationFn: async (files: File[]) => {
            return handleUpload(
                files,
                (files): Promise<UploadResponse<UploadResult[]>> =>
                    uploadApi.uploadMultipleFiles(files as File[]) as Promise<
                        UploadResponse<UploadResult[]>
                    >,
            ) as Promise<UploadResponse<UploadResult[]>>
        },
    })
}

const handleUpload = async (
    files: File[] | File,
    cb: (files: File[] | File) => Promise<UploadResponse<UploadResult[] | UploadResult>>,
): Promise<UploadResponse<UploadResult[] | UploadResult>> => {
    // Nén ảnh nếu quá lớn
    const compressedFile =
        files instanceof File
            ? [await compressImage(files)]
            : await Promise.all(files.map(async (file) => compressImage(file)))

    // Kiểm tra nếu ảnh vẫn quá lớn
    const oversized = compressedFile.filter((f) => f.size > MAX_IMAGE_SIZE)

    if (oversized.length > 0) {
        throw createPayloadTooLargeError(oversized)
    }

    // Tính hash của ảnh
    const filesWithHash =
        files instanceof File
            ? [{ file: compressedFile[0], hashImage: await computeFileHash(compressedFile[0]) }]
            : await Promise.all(
                  compressedFile.map(async (file) => ({
                      file: file,
                      hashImage: await computeFileHash(file),
                  })),
              )

    // Lấy hash của ảnh
    const hashImages = filesWithHash.map(({ hashImage }) => hashImage)

    // Kiểm tra nếu ảnh đã tồn tại
    const checkFileExists = await uploadApi.checkFileExists({ hashImages })

    // Lấy hash của ảnh đã tồn tại
    const existingHashes =
        checkFileExists.data.length === 0
            ? null
            : new Set(checkFileExists.data.map((item) => item.hashImage))

    // Lấy ảnh cần upload
    const fileNeedUpload =
        existingHashes === null
            ? filesWithHash.map(({ file }) => file)
            : filesWithHash
                  .filter(({ hashImage }) => !existingHashes.has(hashImage))
                  .map(({ file }) => file)

    // Nếu không có ảnh cần upload, trả về ảnh đã tồn tại
    if (fileNeedUpload.length === 0) {
        return files instanceof File
            ? {
                  ...checkFileExists,
                  data: checkFileExists.data[0],
              }
            : checkFileExists
    }

    // Upload ảnh
    if (files instanceof File) {
        const response = (await cb(fileNeedUpload[0])) as UploadResponse<UploadResult>
        return {
            ...response,
            data: response.data,
        }
    }

    const response = (await cb(fileNeedUpload)) as UploadResponse<UploadResult[]>

    return {
        ...response,
        data: [...response.data, ...checkFileExists.data],
    }
}
