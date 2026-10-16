import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
// Kích hoạt các plugin cần thiết
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)
export const VN_TZ = 'Asia/Ho_Chi_Minh'
export const FORMAT_TIME = 'DD/MM/YYYY HH:mm'

export const getTimeAgo = (
    lastSeen: dayjs.Dayjs,
    options: { relativeDays?: boolean; isTime?: boolean; hiddenTime?: boolean } = {
        relativeDays: true,
        isTime: false,
        hiddenTime: false,
    },
) => {
    if (!lastSeen) return ''
    const now = dayjs()
    const lastSeenTime = dayjs(lastSeen)
    const diffMinutes = now.diff(lastSeenTime, 'minute')
    const diffDays = now.diff(lastSeenTime, 'day')
    const diffWeeks = Math.floor(diffDays / 7)
    const diffMonths = now.diff(lastSeenTime, 'month')
    if (diffMinutes < 1) {
        return '1 phút'
    } else if (diffMinutes < 60) {
        return `${diffMinutes} phút`
    } else if (diffMinutes < 1440) {
        return `${Math.floor(diffMinutes / 60)} giờ`
    } else if (options.relativeDays && diffDays < 7) {
        return `${diffDays} ngày`
    } else if (options.relativeDays && diffDays >= 7 && diffDays < 30) {
        return `${diffWeeks} tuần`
    } else if (options.relativeDays && diffDays >= 30) {
        return `${diffMonths} tháng`
    } else {
        if (options.isTime) {
            return lastSeenTime.format('HH:mm')
        } else if (options.hiddenTime) {
            return lastSeenTime.format('DD/MM/YYYY')
        }
        return lastSeenTime.format('DD/MM/YYYY HH:mm')
    }
}

export const getTimeLeft = (targetTime) => {
    if (!targetTime) return ''

    const now = dayjs()
    const target = dayjs(targetTime)
    const diffMinutes = target.diff(now, 'minute')

    // Nếu thời gian đã qua
    if (diffMinutes <= 0) {
        return 'Đã hết hạn'
    }

    if (diffMinutes < 1) {
        return 'Sắp đến'
    } else if (diffMinutes < 60) {
        return `Còn ${diffMinutes} phút`
    } else if (diffMinutes < 1440) {
        // < 24 giờ
        return `Còn ${Math.floor(diffMinutes / 60)} giờ`
    } else if (diffMinutes < 10080) {
        // < 7 ngày
        return `Còn ${Math.floor(diffMinutes / 1440)} ngày`
    } else {
        return target.format('DD/MM/YYYY HH:mm')
    }
}

export const isValidDateOrTimestamp = (value) => {
    if (!value || !isNaN(value) || value?.length < 22) {
        return false
    } else {
        return dayjs(value).isValid()
    }
}

// Hàm lấy nhãn ngày (chuẩn timezone)
// dateStr có format DD-MM-YYYY (ví dụ: "13-11-2025")
export const getDateLabel = (dateStr: string) => {
    const date = dayjs(dateStr, 'DD/MM/YYYY').startOf('day')
    const today = dayjs().startOf('day')
    const yesterday = dayjs().subtract(1, 'day').startOf('day')

    if (date.isSame(today, 'day')) return 'Hôm nay'
    if (date.isSame(yesterday, 'day')) return 'Hôm qua'

    return date.format('DD/MM/YYYY')
}
