import { Post } from '@/features/create-post/postInterface'
import Link from 'next/link'
import { VscCommentDiscussionQuote } from 'react-icons/vsc'

interface CommentsProps {
    post: Post
}
export const Comments = ({ post }: CommentsProps) => {
    return (
        <div className="flex items-center gap-1">
            <Link href={`/connoisseur/${post.author.id}/${post.id}`} className={`rounded-lg`}>
                <VscCommentDiscussionQuote className="size-6" />
            </Link>
            <span className="text-teal">{post.commentCount}</span>
        </div>
    )
}
