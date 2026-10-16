import CreatePostDialog from '@/features/create-post/CreatePostDialog'

export default function CreatePage() {
    return (
        <div className="w-full h-full bg-white overflow-hidden">
            <CreatePostDialog isDialog={false} />
        </div>
    )
}
