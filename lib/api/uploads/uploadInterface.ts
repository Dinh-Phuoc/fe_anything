export interface UploadFileRequest {
    file: File
}

export interface UploadMultipleFilesRequest {
    files: File[]
}

export interface UploadResult {
    url: string
    publicId: string
    width: number
    height: number
    name: string
    hashImage: string
}

export interface CheckFileExistsRequest {
    hashImages: string[]
}
