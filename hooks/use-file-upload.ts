'use client'

import { IMAGE_ACCEPT, MAX_IMAGE_SIZE, MAX_IMAGES } from '@/features/create-post/postInterface'
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
    type InputHTMLAttributes,
} from 'react'

export type FileMetadata = {
    name: string
    size: number
    type: string
    url: string
    id: string
}

export interface FileWithPreview {
    file: File | FileMetadata
    id: string
    preview?: string
}

export type FileUploadOptions = {
    maxFiles?: number
    maxSize?: number
    accept?: string
    multiple?: boolean
    initialFiles?: FileMetadata[]

    onFilesChangeAction?: (files: FileWithPreview[]) => void
    onFilesAddedAction?: (addedFiles: FileWithPreview[]) => void
    onErrorAction?: (errors: string[]) => void
}

export type FileUploadState = {
    files: FileWithPreview[]
    isDragging: boolean
    errors: string[]
}

export type FileUploadActions = {
    addFiles: (files: FileList | File[]) => void
    removeFile: (id: string) => void
    clearFiles: () => void
    clearErrors: () => void

    handleDragEnter: (e: DragEvent<HTMLElement>) => void
    handleDragLeave: (e: DragEvent<HTMLElement>) => void
    handleDragOver: (e: DragEvent<HTMLElement>) => void
    handleDrop: (e: DragEvent<HTMLElement>) => void

    handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void
    openFileDialog: () => void

    getInputProps: (
        props?: InputHTMLAttributes<HTMLInputElement>,
    ) => InputHTMLAttributes<HTMLInputElement> & {
        ref: React.Ref<HTMLInputElement>
    }
}

export const useFileUpload = (
    options: FileUploadOptions = {},
): [FileUploadState, FileUploadActions] => {
    const {
        maxFiles = MAX_IMAGES,
        maxSize = MAX_IMAGE_SIZE,
        accept = IMAGE_ACCEPT,
        multiple = false,
        initialFiles = [],
        onFilesChangeAction,
        onFilesAddedAction,
        onErrorAction,
    } = options

    const [state, setState] = useState<FileUploadState>(() => ({
        files: initialFiles.map((file) => ({
            file,
            id: file.id,
            preview: file.url,
        })),
        isDragging: false,
        errors: [],
    }))

    const inputRef = useRef<HTMLInputElement>(null)

    /*
     * --------------------------------------------------------------------------
     * Sync files to parent
     * --------------------------------------------------------------------------
     *
     * IMPORTANT:
     *
     * Never call onFilesChange() inside setState().
     *
     * onFilesChange can update the parent component's state:
     *
     *     onFilesChange={setSelectedFiles}
     *
     * Therefore it must run AFTER GalleryUpload has rendered/updated.
     */
    useEffect(() => {
        onFilesChangeAction?.(state.files)
    }, [state.files, onFilesChangeAction])

    /*
     * --------------------------------------------------------------------------
     * Validate file
     * --------------------------------------------------------------------------
     */
    const validateFile = useCallback(
        (file: File | FileMetadata): string | null => {
            const fileName = file.name
            const fileSize = file.size
            const fileType = file.type || ''

            if (fileSize > maxSize) {
                return `File "${fileName}" exceeds the maximum size of ${formatBytes(maxSize)}.`
            }

            if (accept === '*') {
                return null
            }

            const acceptedTypes = accept.split(',').map((type) => type.trim().toLowerCase())

            const extension = fileName.includes('.')
                ? `.${fileName.split('.').pop()?.toLowerCase()}`
                : ''

            const isAccepted = acceptedTypes.some((type) => {
                // .jpg / .png / .webp
                if (type.startsWith('.')) {
                    return extension === type
                }

                // image/*
                if (type.endsWith('/*')) {
                    const baseType = type.split('/')[0]
                    return fileType.toLowerCase().startsWith(`${baseType}/`)
                }

                // image/jpeg
                return fileType.toLowerCase() === type
            })

            if (!isAccepted) {
                return `File "${fileName}" is not an accepted file type.`
            }

            return null
        },
        [accept, maxSize],
    )

    /*
     * --------------------------------------------------------------------------
     * Create preview
     * --------------------------------------------------------------------------
     */
    const createPreview = useCallback((file: File | FileMetadata): string | undefined => {
        if (file instanceof File) {
            return URL.createObjectURL(file)
        }

        return file.url
    }, [])

    /*
     * --------------------------------------------------------------------------
     * Generate ID
     * --------------------------------------------------------------------------
     */
    const generateUniqueId = useCallback((file: File | FileMetadata): string => {
        if (file instanceof File) {
            return `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
        }

        return file.id
    }, [])

    /*
     * --------------------------------------------------------------------------
     * Revoke preview URL
     * --------------------------------------------------------------------------
     */
    const revokePreview = useCallback((file: FileWithPreview) => {
        if (file.preview && file.file instanceof File && file.file.type.startsWith('image/')) {
            URL.revokeObjectURL(file.preview)
        }
    }, [])

    /*
     * --------------------------------------------------------------------------
     * Clear files
     * --------------------------------------------------------------------------
     */
    const clearFiles = useCallback(() => {
        setState((prev) => {
            for (const file of prev.files) {
                revokePreview(file)
            }

            return {
                ...prev,
                files: [],
                errors: [],
            }
        })

        if (inputRef.current) {
            inputRef.current.value = ''
        }
    }, [revokePreview])

    /*
     * --------------------------------------------------------------------------
     * Add files
     * --------------------------------------------------------------------------
     */
    const addFiles = useCallback(
        (files: FileList | File[]) => {
            if (!files || files.length === 0) {
                return
            }

            const newFilesArray = Array.from(files)

            const validFiles: FileWithPreview[] = []
            const errors: string[] = []

            /*
             * Single file mode
             */
            if (!multiple) {
                const file = newFilesArray[0]

                if (!file) {
                    return
                }

                const validationError = validateFile(file)

                if (validationError) {
                    onErrorAction?.([validationError])

                    setState((prev) => ({
                        ...prev,
                        errors: [validationError],
                    }))

                    return
                }

                const newFile: FileWithPreview = {
                    file,
                    id: generateUniqueId(file),
                    preview: createPreview(file),
                }

                validFiles.push(newFile)
            } else {
                /*
                 * Multiple file mode
                 */

                setState((prev) => {
                    const currentFiles = prev.files

                    /*
                     * Check max files
                     */
                    if (
                        maxFiles !== Number.POSITIVE_INFINITY &&
                        currentFiles.length + newFilesArray.length > maxFiles
                    ) {
                        const error = `You can only upload a maximum of ${maxFiles} files.`

                        errors.push(error)

                        return {
                            ...prev,
                            errors: [error],
                        }
                    }

                    /*
                     * Validate every file
                     */
                    for (const file of newFilesArray) {
                        /*
                         * Check duplicate
                         */
                        const isDuplicate = currentFiles.some(
                            (existingFile) =>
                                existingFile.file.name === file.name &&
                                existingFile.file.size === file.size,
                        )

                        if (isDuplicate) {
                            continue
                        }

                        /*
                         * Validate
                         */
                        const validationError = validateFile(file)

                        if (validationError) {
                            errors.push(validationError)
                            continue
                        }

                        validFiles.push({
                            file,
                            id: generateUniqueId(file),
                            preview: createPreview(file),
                        })
                    }

                    if (validFiles.length === 0) {
                        return {
                            ...prev,
                            errors,
                        }
                    }

                    const newFiles = [...currentFiles, ...validFiles]

                    return {
                        ...prev,
                        files: newFiles,
                        errors,
                    }
                })

                /*
                 * IMPORTANT:
                 *
                 * onFilesAdded is safe here because this is NOT inside
                 * the setState updater.
                 */
                if (validFiles.length > 0) {
                    onFilesAddedAction?.(validFiles)
                }

                if (errors.length > 0) {
                    onErrorAction?.(errors)
                }

                if (inputRef.current) {
                    inputRef.current.value = ''
                }

                return
            }

            /*
             * Single file mode
             *
             * Replace the current file.
             */
            setState((prev) => {
                for (const oldFile of prev.files) {
                    revokePreview(oldFile)
                }

                return {
                    ...prev,
                    files: validFiles,
                    errors,
                }
            })

            if (validFiles.length > 0) {
                onFilesAddedAction?.(validFiles)
            }

            if (errors.length > 0) {
                onErrorAction?.(errors)
            }

            if (inputRef.current) {
                inputRef.current.value = ''
            }
        },
        [
            multiple,
            maxFiles,
            validateFile,
            generateUniqueId,
            createPreview,
            revokePreview,
            onFilesAddedAction,
            onErrorAction,
        ],
    )

    /*
     * --------------------------------------------------------------------------
     * Remove file
     * --------------------------------------------------------------------------
     */
    const removeFile = useCallback(
        (id: string) => {
            setState((prev) => {
                const fileToRemove = prev.files.find((file) => file.id === id)

                if (fileToRemove) {
                    revokePreview(fileToRemove)
                }

                return {
                    ...prev,
                    files: prev.files.filter((file) => file.id !== id),
                    errors: [],
                }
            })
        },
        [revokePreview],
    )

    /*
     * --------------------------------------------------------------------------
     * Clear errors
     * --------------------------------------------------------------------------
     */
    const clearErrors = useCallback(() => {
        setState((prev) => ({
            ...prev,
            errors: [],
        }))
    }, [])

    /*
     * --------------------------------------------------------------------------
     * Drag events
     * --------------------------------------------------------------------------
     */
    const handleDragEnter = useCallback((e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        e.stopPropagation()

        setState((prev) => ({
            ...prev,
            isDragging: true,
        }))
    }, [])

    const handleDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        e.stopPropagation()

        if (e.currentTarget.contains(e.relatedTarget as Node)) {
            return
        }

        setState((prev) => ({
            ...prev,
            isDragging: false,
        }))
    }, [])

    const handleDragOver = useCallback((e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        e.stopPropagation()
    }, [])

    const handleDrop = useCallback(
        (e: DragEvent<HTMLElement>) => {
            e.preventDefault()
            e.stopPropagation()

            setState((prev) => ({
                ...prev,
                isDragging: false,
            }))

            if (inputRef.current?.disabled) {
                return
            }

            const droppedFiles = e.dataTransfer.files

            if (!droppedFiles || droppedFiles.length === 0) {
                return
            }

            if (!multiple) {
                addFiles([droppedFiles[0]])
                return
            }

            addFiles(droppedFiles)
        },
        [addFiles, multiple],
    )

    /*
     * --------------------------------------------------------------------------
     * Input change
     * --------------------------------------------------------------------------
     */
    const handleFileChange = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files

            if (!files || files.length === 0) {
                return
            }

            addFiles(files)
        },
        [addFiles],
    )

    /*
     * --------------------------------------------------------------------------
     * Open file dialog
     * --------------------------------------------------------------------------
     */
    const openFileDialog = useCallback(() => {
        inputRef.current?.click()
    }, [])

    /*
     * --------------------------------------------------------------------------
     * Input props
     * --------------------------------------------------------------------------
     */
    const getInputProps = useCallback(
        (props: InputHTMLAttributes<HTMLInputElement> = {}) => {
            return {
                ...props,
                type: 'file' as const,
                onChange: handleFileChange,
                accept: props.accept || accept,
                multiple: props.multiple !== undefined ? props.multiple : multiple,
                ref: inputRef,
            }
        },
        [accept, multiple, handleFileChange],
    )

    return [
        state,
        {
            addFiles,
            removeFile,
            clearFiles,
            clearErrors,
            handleDragEnter,
            handleDragLeave,
            handleDragOver,
            handleDrop,
            handleFileChange,
            openFileDialog,
            getInputProps,
        },
    ]
}

/*
 * --------------------------------------------------------------------------
 * Format bytes
 * --------------------------------------------------------------------------
 */
export const formatBytes = (bytes: number, decimals = 2): string => {
    if (bytes === 0) {
        return '0 Bytes'
    }

    const k = 1024
    const dm = decimals < 0 ? 0 : decimals

    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']

    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return Number.parseFloat((bytes / k ** i).toFixed(dm)) + sizes[i]
}
