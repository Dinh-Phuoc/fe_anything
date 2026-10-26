import { Tour } from '@/components/ui/tour'
import { MAX_IMAGE_SIZE_MB, MAX_IMAGES } from '@/features/create-post/postInterface'

export enum TourName {
    CREATE_POST = 'create-post',
    START_RATE = 'start-rate',
}

export enum CreatePostStep {
    STEP_1 = 'create-post-step-1',
    STEP_2 = 'create-post-step-2',
    STEP_3 = 'create-post-step-3',
    STEP_4 = 'create-post-step-4',
    STEP_5 = 'create-post-step-5',
    STEP_6 = 'create-post-step-6',
    STEP_7 = 'create-post-step-7',
}

export enum StartRateStep {
    STEP_1 = 'start-rate-step-1',
}

export const tours = [
    {
        id: TourName.CREATE_POST,
        steps: [
            {
                id: CreatePostStep.STEP_1,
                title: 'Chọn chế độ bài viết',
                content:
                    'Mặc định là chế độ đánh giá, bạn cần chọn số sao cho bài đánh giá của mình',
            },
            {
                id: CreatePostStep.STEP_2,
                title: 'Thêm điểm đánh giá',
                content: 'Chọn số sao tương xứng với trải nghiệm của bạn.',
            },
            {
                id: CreatePostStep.STEP_3,
                title: 'Thêm nội dung đánh giá',
                content: 'Nơi viết nên những trải nghiệm cay, đăng, ngọt, bùi bạn đã trải qua.',
            },
            {
                id: CreatePostStep.STEP_4,
                title: 'Thêm thông tin',
                content:
                    'Thêm thông tin để bài đánh giá của bạn trở nên công tâm, đáng tin cậy hơn.',
            },
            {
                id: CreatePostStep.STEP_5,
                title: 'Thêm ảnh',
                content: `Hiện tại chỉ hỗ trợ tối đa ${MAX_IMAGES} ảnh, mỗi ảnh không quá ${MAX_IMAGE_SIZE_MB}MB. Hãy chọn ảnh phù hợp để bài đánh giá của bạn trở nên công tâm, đáng tin cậy hơn.`,
            },
            {
                id: CreatePostStep.STEP_6,
                title: 'Thêm liên kết',
                content:
                    'Liên kết có thể là địa chỉ quán ăn, link GrabFood, link Youtube, link Google Maps,... Thêm liên kết để người khác có thể tìm hiểu thêm về địa điểm, sản phẩm, dịch vụ,...',
            },
            {
                id: CreatePostStep.STEP_7,
                title: 'Xác nhận tạo bài đánh giá',
                content:
                    'Sau khi đã hoàn thành tất cả các bước, hãy nhấn nút "Tạo bài đánh giá" để tạo bài đánh giá của bạn.',
            },
        ],
    },
    {
        id: TourName.START_RATE,
        steps: [
            {
                id: StartRateStep.STEP_1,
                title: 'Trò chuyện với AI để tạo bài viết',
                content:
                    'Đây là khung chat với AI của Rate Anything. Hãy mô tả trải nghiệm của bạn — AI sẽ giúp bạn viết bài đánh giá chỉ trong vài giây.',
                side: 'left',
                align: 'center',
            },
        ],
    },
] satisfies Tour[]
