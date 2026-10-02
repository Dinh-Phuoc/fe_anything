import { useGetCommentsByPostId } from '@/lib/api/post/postQuery'

interface CommentListProps {
    postId: string
}

export const CommentList = ({ postId }: CommentListProps) => {
    const { data, isLoading } = useGetCommentsByPostId(postId)
    return <div>CommentList</div>
}
