import { Button } from '@/components/ui/button'
import { LinkInterface, PostLinkType } from '@/features/create-post/postInterface'
import { IoMdLink } from 'react-icons/io'
import {
    Popover,
    PopoverContent,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { ArrowUpRightIcon } from 'lucide-react'
import { FaRegCopy } from 'react-icons/fa'
import { copyText } from '@/lib/utils/copy'
import { Empty, EmptyDescription } from '@/components/ui/empty'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'

type Props = {
    links: LinkInterface[]
    postId: string
}

function getColor(type: LinkInterface['type']): string {
    switch (type) {
        case PostLinkType.Website:
            return 'text-blue-500'
        case PostLinkType.Facebook:
            return 'text-blue-500'
        case PostLinkType.Instagram:
            return 'text-orange-500'
        case PostLinkType.TikTok:
            return 'text-black/50'
        case PostLinkType.Youtube:
            return 'text-red-500'
        case PostLinkType.GoogleMaps:
            return 'text-black'
        case PostLinkType.GrabFood:
            return 'text-green-500'
        case PostLinkType.ShopeeFood:
            return 'text-orange-500'
        default:
            return 'text-gray-500'
    }
}

export function ListLink({ links, postId }: Props) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <div className="flex items-center">
                    <Button variant="ghost" size="icon" className={`rounded-lg`}>
                        <IoMdLink className="size-6" />
                    </Button>
                    <span className="text-xs">{links.length}</span>
                </div>
            </PopoverTrigger>
            <PopoverContent>
                <PopoverHeader className="border-b border-gray-200 pb-2">
                    <PopoverTitle>Danh sách liên kết</PopoverTitle>
                </PopoverHeader>
                {links.length > 0 ? (
                    <div className="flex flex-col gap-2">
                        {links.map((link) => (
                            <div className="flex items-center justify-between gap-2" key={link.id}>
                                <span className={`${getColor(link.type)}`}>
                                    {PostLinkType[link.type]}
                                </span>
                                <div className="flex items-center gap-2">
                                    <Badge
                                        className="h-6 rounded-sm"
                                        render={
                                            <a
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Truy cập liên kết
                                                <ArrowUpRightIcon />
                                            </a>
                                        }
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => copyText(link.url)}
                                    >
                                        <FaRegCopy />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <Empty className="pt-0">
                        <EmptyDescription>
                            <DotLottieReact src="/dynamic/no_result_found.lottie" loop autoplay />
                            <span>Người đánh giá chưa thêm liên kết</span>
                        </EmptyDescription>
                    </Empty>
                )}
            </PopoverContent>
        </Popover>
    )
}
