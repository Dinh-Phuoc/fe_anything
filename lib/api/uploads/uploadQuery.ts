import { useMutation } from '@tanstack/react-query'
import { UploadFileRequest, UploadResult } from './uploadInterface'
import { uploadApi } from './uploadApi'
import { ApiErrorResponse, UploadResponse } from '@/interfaces/responseInterfaces'
import { UploadQueryKey } from './uploadQueryKey'
import { computeFileHash } from '@/lib/utils'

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
            // const filesWithHash = await Promise.all(
            //     files.map(async (file) => ({
            //         file,
            //         hashImage: await computeFileHash(file),
            //     })),
            // )

            // const hashImages = filesWithHash.map(({ hashImage }) => hashImage)

            // const checkFileExists = await uploadApi.checkFileExists({ hashImages })

            // const existingHashes =
            //     checkFileExists.data.length === 0
            //         ? null
            //         : new Set(checkFileExists.data.map((item) => item.hashImage))

            // const fileNeedUpload =
            //     existingHashes === null
            //         ? filesWithHash.map(({ file }) => file)
            //         : filesWithHash
            //               .filter(({ hashImage }) => !existingHashes.has(hashImage))
            //               .map(({ file }) => file)

            // if (fileNeedUpload.length === 0) {
            //     return checkFileExists
            // }

            // const response = await uploadApi.uploadMultipleFiles(fileNeedUpload)

            // return {
            //     ...response,
            //     data: [...response.data, ...checkFileExists.data],
            // }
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
