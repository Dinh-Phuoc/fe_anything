export const currentUser = {
    name: 'Linh Trang',
    role: 'Người đánh giá du lịch',
    avatar: '/sea.jpg',
}

export type Comment = {
    id: string
    author: string
    avatar: string
    body: string
}

export type ReviewPost = {
    id: string
    author: string
    avatar?: string
    time: string
    category: string
    rating: number
    body: string
    photo?: string
    place: string
    address: string
    likes: number
    liked: boolean
    unlikes: number
    unliked: boolean
    comments: Comment[]
}

export const initialPosts: ReviewPost[] = [
    {
        id: 'p1',
        author: 'Mai Anh',
        avatar: '/sea.jpg',
        time: '2 giờ',
        category: 'Đánh giá nhà hàng',
        rating: 4.8,
        body: 'Món vịt áp chảo ở Ember & Oak xứng đáng với 40 phút chờ đợi. Da giòn, thịt mềm, sốt đậm vị và rượu vang địa phương rất có chiều sâu. Phục vụ ân cần mà không rườm rà.',
        photo: '/sea.jpg',
        place: 'Ember & Oak',
        address: '42 Nguyễn Huệ, Quận 1, TP.HCM',
        likes: 128,
        liked: false,
        unlikes: 13,
        unliked: true,
        comments: [
            {
                id: 'c1',
                author: 'Đạt P.',
                avatar: '/sea.jpg',
                body: 'Cách trình bày đẹp thật, cuối tuần này mình ghé thử.',
            },
        ],
    },
    {
        id: 'p2',
        author: 'Tùng Nguyễn',
        avatar: '/sea.jpg',
        time: '5 giờ',
        category: 'Đánh giá khách sạn',
        rating: 4.5,
        body: 'Ở Casa Mar hai đêm. Hồ bơi trên mái lúc hoàng hôn là điểm sáng nhất. Phòng yên tĩnh, buffet sáng phong phú, nhân viên nhớ tên khách ngay từ ngày thứ hai.',
        photo: '/sea.jpg',
        place: 'Casa Mar',
        address: '24 Trần Phú, Hội An, Quảng Nam',
        likes: 204,
        liked: false,
        unlikes: 13,
        unliked: false,
        comments: [],
    },
]

export const suggestions = [
    { name: 'Bản Sương', note: 'Homestay vùng núi', avatar: '/sea.jpg' },
    { name: 'Cơm Nhà', note: 'Bếp gia đình', avatar: '/sea.jpg' },
]

export const trending = ['Cà phê ven biển', 'Khách sạn boutique', 'Ẩm thực đường phố']
