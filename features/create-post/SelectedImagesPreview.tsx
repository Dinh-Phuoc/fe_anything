import { Button } from '@/components/ui/button'
import { FileWithPreview } from '@/hooks/use-file-upload'

interface SelectedImagesPreviewProps {
    files: FileWithPreview[]
    onClear: () => void
}

export function SelectedImagesPreview({ files, onClear }: SelectedImagesPreviewProps) {
    const previews = files.slice(0, 4)
    const extraCount = files.length - previews.length

    return (
        <div className="space-y-2">
            <div className="flex justify-end">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onClear}
                    className="text-destructive hover:text-destructive"
                >
                    Xóa tất cả
                </Button>
            </div>

            <div className="grid grid-cols-4 gap-2 overflow-hidden rounded-lg border">
                {previews.map((item) => {
                    const src = item.preview ?? ''
                    return (
                        <div
                            key={item.id}
                            className="relative aspect-square overflow-hidden bg-muted"
                        >
                            {src && (
                                <img
                                    src={src}
                                    alt={item.file.name}
                                    className="h-full w-full object-cover"
                                />
                            )}
                            {extraCount > 0 && previews.indexOf(item) === previews.length - 1 && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-lg font-semibold text-white">
                                    +{extraCount}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
