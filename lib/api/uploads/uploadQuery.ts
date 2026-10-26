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
    const filesWithHash =
        files instanceof File
            ? [{ file: files, hashImage: await computeFileHash(files) }]
            : await Promise.all(
                  files.map(async (file) => ({
                      file,
                      hashImage: await computeFileHash(file),
                  })),
              )

    const hashImages = filesWithHash.map(({ hashImage }) => hashImage)

    const checkFileExists = await uploadApi.checkFileExists({ hashImages })

    const existingHashes =
        checkFileExists.data.length === 0
            ? null
            : new Set(checkFileExists.data.map((item) => item.hashImage))

    const fileNeedUpload =
        existingHashes === null
            ? filesWithHash.map(({ file }) => file)
            : filesWithHash
                  .filter(({ hashImage }) => !existingHashes.has(hashImage))
                  .map(({ file }) => file)

    if (fileNeedUpload.length === 0) {
        return files instanceof File
            ? {
                  ...checkFileExists,
                  data: checkFileExists.data[0],
              }
            : checkFileExists
    }

    const compressedFile = await Promise.all(
        fileNeedUpload.map(async (file) => compressImage(file)),
    )

    const oversized = compressedFile.filter((f) => f.size > MAX_IMAGE_SIZE)
    if (oversized.length > 0) {
        throw createPayloadTooLargeError(oversized)
    }

    if (files instanceof File) {
        const response = (await cb(compressedFile[0])) as UploadResponse<UploadResult>
        return {
            ...response,
            data: response.data,
        }
    }

    const response = (await cb(compressedFile)) as UploadResponse<UploadResult[]>

    return {
        ...response,
        data: [...response.data, ...checkFileExists.data],
    }
}
