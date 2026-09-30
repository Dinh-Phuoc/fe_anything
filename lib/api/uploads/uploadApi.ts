import { UploadResponse } from '@/interfaces/responseInterfaces'
import { BaseApi } from '../baseApi'
import { CheckFileExistsRequest, UploadFileRequest, UploadResult } from './uploadInterface'

export class UploadApi extends BaseApi {
    constructor() {
        super('/uploads')
    }

    async uploadFile(payload: UploadFileRequest): Promise<UploadResponse<UploadResult>> {
        const formData = new FormData()

        formData.append('File', payload.file, payload.file.name)
        return await this.post(
            '/single',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
            {
                requireAuth: true,
            },
        )
    }

    async uploadMultipleFiles(files: File[]): Promise<UploadResponse<UploadResult[]>> {
        const formData = new FormData()

        files.forEach((file) => {
            formData.append('Files', file, file.name)
        })

        return await this.post(
            '/multiple',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
            {
                requireAuth: true,
            },
        )
    }

    async checkFileExists(
        payload: CheckFileExistsRequest,
    ): Promise<UploadResponse<UploadResult[]>> {
        return await this.post('/check-exists', payload)
    }
}

export const uploadApi = new UploadApi()
