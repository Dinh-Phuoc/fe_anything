import { ClientQuery } from '@/hooks/useClientQuery'
import { BaseApi } from '../baseApi'

export class NotificationApi extends BaseApi {
    constructor() {
        super('/notifications')
    }

    async getNotifications(clientQuery: ClientQuery): Promise<any> {
        return this.get('', { params: clientQuery })
    }

    async getUnreadCount(): Promise<any> {
        return this.get('/unread-count')
    }

    async markAsRead(notificationId: string): Promise<any> {
        return this.put(`/${notificationId}/read`, undefined, undefined, { requireAuth: true })
    }

    async markAllAsRead(): Promise<any> {
        return this.put('/read-all', undefined, undefined, { requireAuth: true })
    }
}

export const notificationApi = new NotificationApi()
