import { useMutation } from '@tanstack/react-query'
import { UploadFileRequest, UploadResult } from './uploadInterface'
import { uploadApi } from './uploadApi'
import { ApiErrorResponse, UploadResponse } from '@/interfaces/responseInterfaces'
import { UploadQueryKey } from './uploadQueryKey'
import { computeFileHash } from '@/lib/utils'

export const useUploadSingle = () => {
    return useMutation<UploadResponse<UploadResult>, ApiErrorResponse, UploadFileRequest>({
        mutationKey: [UploadQueryKey.Single],
        mutationFn: (request) => uploadApi.uploadFile(request),
    })
}

export const useUploadMultiple = () => {
    return useMutation<UploadResponse<UploadResult[]>, ApiErrorResponse, File[]>({
        mutationKey: [UploadQueryKey.Multiple],

        mutationFn: async (files) => {
            const filesWithHash = await Promise.all(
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
                return checkFileExists
            }

            const response = await uploadApi.uploadMultipleFiles(fileNeedUpload)

            return {
                ...response,
                data: [...response.data, ...checkFileExists.data],
            }
        },
    })
}
