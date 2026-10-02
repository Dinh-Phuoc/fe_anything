import { Button } from '@/components/ui/button'
import { LinkInterface, PostLinkType } from '../postInterface'
import { FaLink } from 'react-icons/fa'

interface LinkPreviewProps {
    links: LinkInterface[]
    onRemove: (index: number) => void
    isPending: boolean
}

function getLinkTypeLabel(type: PostLinkType): string {
    const labels: Record<PostLinkType, string> = {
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
    return labels[type]
}

export function LinkPreview({ links, onRemove, isPending }: LinkPreviewProps) {
    return (
        <div className="flex flex-col gap-2">
            {links.map((link, index) => (
                <div
                    key={`${link.url}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-md border bg-muted/30 px-3 py-2"
                >
                    <div className="flex min-w-0 items-center gap-2">
                        <FaLink className="size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{link.url}</p>
                            <p className="text-xs text-muted-foreground">
                                {getLinkTypeLabel(link.type)}
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onRemove(index)}
                        disabled={isPending}
                    >
                        X
                    </Button>
                </div>
            ))}
        </div>
    )
}
