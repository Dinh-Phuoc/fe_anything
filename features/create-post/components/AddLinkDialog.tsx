'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

import { LinkInterface, MAX_LINKS, PostLinkType } from '../postInterface'
import {
    Drawer,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer'

const POST_LINK_TYPE_LABELS: Record<PostLinkType, string> = {
    [PostLinkType.GoogleMaps]: 'Google Maps',
    [PostLinkType.GrabFood]: 'GrabFood',
    [PostLinkType.ShopeeFood]: 'ShopeeFood',
    [PostLinkType.Website]: 'Website',
    [PostLinkType.Facebook]: 'Facebook',
    [PostLinkType.Instagram]: 'Instagram',
    [PostLinkType.TikTok]: 'TikTok',
    [PostLinkType.Youtube]: 'YouTube',
    [PostLinkType.Other]: 'Khác',
}

interface LinkRow {
    id: string
    url: string
    type: PostLinkType
    error: string | null
}

interface AddLinkDialogProps {
    open: boolean
    isDialog?: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: (links: LinkInterface[]) => void
}

let linkIdCounter = 0

function makeLinkRow(type: PostLinkType = PostLinkType.GoogleMaps): LinkRow {
    return {
        id: `link-${++linkIdCounter}`,
        url: '',
        type,
        error: null,
    }
}

export default function AddLinkDialog({
    open,
    isDialog = true,
    onOpenChange,
    onConfirm,
}: AddLinkDialogProps) {
    const [rows, setRows] = useState<LinkRow[]>([makeLinkRow()])

    const handleReset = () => {
        setRows([makeLinkRow()])
    }

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            handleReset()
        }
        onOpenChange(nextOpen)
    }

    const updateRow = (id: string, field: 'url' | 'type', value: string) => {
        setRows((prev) =>
            prev.map((row) => {
                if (row.id !== id) return row
                if (field === 'type') {
                    return { ...row, type: Number(value) as PostLinkType, error: null }
                }
                return { ...row, url: value, error: null }
            }),
        )
    }

    const addRow = () => {
        if (rows.length >= 10) {
            toast.add({
                title: `Bạn chỉ có thể thêm tối đa ${MAX_LINKS} liên kết.`,
                description: 'Vui lòng xóa một số liên kết trước khi thêm mới.',
                type: 'error',
            })
            return
        }
        setRows((prev) => [...prev, makeLinkRow()])
    }

    const removeRow = (id: string) => {
        setRows((prev) => {
            const filtered = prev.filter((r) => r.id !== id)
            // Luôn giữ ít nhất 1 row
            return filtered.length === 0 ? [makeLinkRow()] : filtered
        })
    }

    const validateUrl = (url: string): string | null => {
        if (!url.trim()) return 'Vui lòng nhập URL.'
        try {
            new URL(url.trim())
            return null
        } catch {
            return 'URL không hợp lệ (phải có https://...).'
        }
    }

    const handleConfirm = () => {
        const validated: LinkRow[] = rows.map((row) => ({
            ...row,
            error: validateUrl(row.url),
        }))

        const hasErrors = validated.some((r) => r.error !== null)

        if (hasErrors) {
            setRows(validated)
            toast.add({
                title: 'Dữ liệu không hợp lệ',
                description: 'Vui lòng kiểm tra lại các đường dẫn.',
                type: 'error',
            })
            return
        }

        const links: LinkInterface[] = rows.map((row) => ({
            url: row.url.trim(),
            type: row.type,
        }))

        onConfirm(links)
        handleReset()
        onOpenChange(false)
    }

    const ParentComponent = isDialog ? Dialog : Drawer
    const ContentComponent = isDialog ? DialogContent : DrawerContent
    const HeaderComponent = isDialog ? DialogHeader : DrawerHeader
    const TitleComponent = isDialog ? DialogTitle : DrawerTitle
    const FooterComponent = isDialog ? DialogFooter : DrawerFooter

    return (
        <ParentComponent open={open} onOpenChange={handleOpenChange}>
            <ContentComponent className="sm:max-w-lg max-sm:h-full">
                <HeaderComponent>
                    <TitleComponent>
                        Thêm liên kết{' '}
                        {rows.length >= MAX_LINKS && (
                            <span className="text-destructive text-sm">
                                (Tối đa {MAX_LINKS} liên kết)
                            </span>
                        )}
                    </TitleComponent>
                </HeaderComponent>

                <div
                    className={cn(
                        'space-y-3 overflow-y-auto',
                        !isDialog ? 'h-full px-3' : 'max-h-100',
                    )}
                >
                    {rows.map((row) => (
                        <div key={row.id} className="flex items-start gap-2">
                            {/* URL */}
                            <div className="flex-1 space-y-1">
                                <Input
                                    value={row.url}
                                    onChange={(e) => updateRow(row.id, 'url', e.target.value)}
                                    placeholder="https://..."
                                    autoFocus={row.id === rows[0].id}
                                />
                                {row.error && (
                                    <p className="text-sm text-destructive">{row.error}</p>
                                )}
                            </div>

                            {/* Type */}
                            <Select
                                value={row.type.toString()}
                                onValueChange={(value) => updateRow(row.id, 'type', value)}
                            >
                                <SelectTrigger className="w-36 shrink-0">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(POST_LINK_TYPE_LABELS).map(([key, label]) => (
                                        <SelectItem key={key} value={key}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {/* Remove */}
                            {rows.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeRow(row.id)}
                                    className="shrink-0 size-8 text-muted-foreground hover:text-destructive"
                                    aria-label="Xóa liên kết"
                                >
                                    ✕
                                </Button>
                            )}
                        </div>
                    ))}

                    {/* Thêm dòng mới */}
                    <Button
                        onClick={addRow}
                        className={cn(
                            'w-full gap-2 border-2 border-dashed',
                            'text-sm text-foreground transition-colors bg-white hover:bg-black/10 border-primary',
                        )}
                    >
                        + Thêm liên kết
                    </Button>
                </div>

                <FooterComponent className="gap-2">
                    <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                        Huỷ
                    </Button>
                    <Button type="button" onClick={handleConfirm}>
                        Xác nhận
                    </Button>
                </FooterComponent>
            </ContentComponent>
        </ParentComponent>
    )
}
