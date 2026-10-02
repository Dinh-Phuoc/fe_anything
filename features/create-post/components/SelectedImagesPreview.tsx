import { ImageGallery } from '@/components/reui/image-gallery'
import { Button } from '@/components/ui/button'
import { FileWithPreview } from '@/hooks/use-file-upload'

interface SelectedImagesPreviewProps {
    files: FileWithPreview[]
    onClear: () => void
    onClearImage: (image: FileWithPreview) => void
}

export function SelectedImagesPreview({
    files,
    onClear,
    onClearImage,
}: SelectedImagesPreviewProps) {
    return (
        <div className="space-y-2">
            <div className="flex justify-end">
                <Button
                    type="button"
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    size="sm"
                    onClick={onClear}
                >
                    Xóa tất cả
                </Button>
            </div>
            <ImageGallery
                className="p-0"
                images={files}
                onActionOnImage={onClearImage}
                hideCloseButton={false}
            />
        </div>
    )
}
