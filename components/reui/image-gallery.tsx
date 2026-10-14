'use client'

import { useCallback, useEffect, useState } from 'react'

import { cn } from 'cn'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { RoundedButton } from '../RoundedButton'
import { FileWithPreview } from '@/hooks/use-file-upload'
import { IoCloseOutline } from 'react-icons/io5'

interface ImageGalleryProps {
    images: string[] | FileWithPreview[]
    className?: string
    onActionOnImage?: (image: FileWithPreview) => void
    hideCloseButton?: boolean
}

export function ImageGallery({
    images,
    className,
    onActionOnImage,
    hideCloseButton = true,
}: ImageGalleryProps) {
    const [mainApi, setMainApi] = useState<CarouselApi>()
    const [thumbApi, setThumbApi] = useState<CarouselApi>()
    const [selectedIndex, setSelectedIndex] = useState(0)

    const onThumbClick = useCallback(
        (index: number) => {
            if (!mainApi || !thumbApi) return
            mainApi.scrollTo(index)
        },
        [mainApi, thumbApi],
    )

    const onSelect = useCallback(() => {
        if (!mainApi || !thumbApi) return
        const index = mainApi.selectedScrollSnap()
        setSelectedIndex(index)
        thumbApi.scrollTo(index)
    }, [mainApi, thumbApi])

    useEffect(() => {
        if (!mainApi) return
        onSelect()
        mainApi.on('select', onSelect)
        mainApi.on('reInit', onSelect)
        return () => {
            mainApi.off('select', onSelect)
            mainApi.off('reInit', onSelect)
        }
    }, [mainApi, onSelect])

    return (
        <div className={cn('flex w-full items-center justify-center p-4', className)}>
            <div className="group relative w-full overflow-hidden rounded-xl">
                {/* Main Carousel */}
                <Carousel setApi={setMainApi} className="w-full">
                    <CarouselContent>
                        {images.map((image, index) => (
                            <CarouselItem key={index} className="">
                                <div className="bg-muted relative aspect-video w-full overflow-hidden">
                                    {!hideCloseButton && (
                                        <RoundedButton
                                            className="absolute top-2 right-2 z-30"
                                            onClick={() => onActionOnImage?.(image)}
                                            size="icon"
                                        >
                                            <IoCloseOutline className="size-5" />
                                        </RoundedButton>
                                    )}
                                    {/* Background */}
                                    <img
                                        src={typeof image === 'string' ? image : image.preview}
                                        alt=""
                                        aria-hidden="true"
                                        width={1200}
                                        height={675}
                                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
                                    />

                                    {/* Main image */}
                                    <img
                                        src={typeof image === 'string' ? image : image.preview}
                                        alt={`Slide ${index + 1}`}
                                        width={1200}
                                        height={675}
                                        className="relative z-10 h-full w-full object-contain"
                                    />
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>

                {/* Overlay Thumbnails Container */}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent p-4 transition-opacity duration-300">
                    <div className="relative mx-auto w-full max-w-md">
                        <Carousel
                            setApi={setThumbApi}
                            opts={{
                                containScroll: 'keepSnaps',
                                dragFree: true,
                            }}
                            className="w-full"
                        >
                            <CarouselContent className="-ml-2 flex-row">
                                {images.map((image, index) => (
                                    <CarouselItem
                                        key={index}
                                        className="basis-auto cursor-pointer pl-2 sm:basis-1/8"
                                        onClick={() => onThumbClick(index)}
                                    >
                                        <div
                                            className={cn(
                                                'max-sm:w-10 max-sm:h-10 relative aspect-square overflow-hidden rounded-md border-2 transition-all duration-300',
                                                index === selectedIndex
                                                    ? 'border-white opacity-100 ring-2 ring-black/20'
                                                    : 'border-white/40 opacity-50 hover:opacity-80',
                                            )}
                                        >
                                            <img
                                                src={
                                                    typeof image === 'string'
                                                        ? image
                                                        : image.preview
                                                }
                                                alt={`Thumb ${index + 1}`}
                                                width={200}
                                                height={200}
                                                className="h-full w-full  object-cover"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>
                    </div>
                </div>
            </div>
        </div>
    )
}
