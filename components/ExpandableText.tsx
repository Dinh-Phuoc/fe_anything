import { cn } from '@/lib/utils'
import React, { useCallback, useEffect, useRef, useState } from 'react'

interface ExpandableTextProps {
    text: string
    lines?: number
    className?: string
    hintClassName?: string
}

export const ExpandableText: React.FC<ExpandableTextProps> = ({
    text,
    lines = 3,
    className,
    hintClassName,
}) => {
    const contentRef = useRef<HTMLDivElement>(null)

    const [expanded, setExpanded] = useState(false)
    const [defaultHeight, setDefaultHeight] = useState(0)
    const [maxHeight, setMaxHeight] = useState(0)
    const [canExpand, setCanExpand] = useState(false)

    const measure = useCallback(() => {
        const el = contentRef.current

        if (!el) return

        const style = window.getComputedStyle(el)

        const lineHeight =
            style.lineHeight === 'normal'
                ? parseFloat(style.fontSize) * 1.2
                : parseFloat(style.lineHeight)

        const collapsedHeight = lineHeight * lines
        const fullHeight = el.scrollHeight

        setDefaultHeight(collapsedHeight)
        setMaxHeight(fullHeight)
        setCanExpand(fullHeight > collapsedHeight + 1)
    }, [lines])

    useEffect(() => {
        measure()

        const el = contentRef.current

        if (!el) return

        const resizeObserver = new ResizeObserver(() => {
            measure()
        })

        resizeObserver.observe(el)

        return () => {
            resizeObserver.disconnect()
        }
    }, [measure, text])

    const handleToggle = () => {
        if (!canExpand) return

        setExpanded((prev) => !prev)
    }

    return (
        <div
            className={cn(
                'relative overflow-hidden transition-[height] duration-300 ease-in-out',
                canExpand && 'cursor-pointer',
                className,
            )}
            style={{
                height: expanded ? maxHeight : defaultHeight,
            }}
            onClick={handleToggle}
        >
            {/* Full content */}
            <div ref={contentRef} className="leading-6">
                <p className="m-0 whitespace-pre-wrap">{text}</p>
            </div>

            {/* Collapsed hint */}
            {canExpand && !expanded && (
                <span
                    className={cn(
                        `
                        pointer-events-none
                        absolute
                        bottom-0
                        right-0
                        z-10
                        pl-25
                        font-semibold
                        text-primary
                        `,
                        `
                        bg-gradient-to-r
                        from-transparent
                        via-background
                        to-background
                        `,
                        hintClassName,
                    )}
                >
                    ... Xem thêm
                </span>
            )}

            {/* Expanded hint */}
            {canExpand && expanded && (
                <div className="mt-1 text-center">
                    <span className={cn('text-sm font-medium text-primary', 'hover:underline')}>
                        Thu gọn
                    </span>
                </div>
            )}
        </div>
    )
}
