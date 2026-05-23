import apiClient from './apiClient'
import { API_ROUTES } from '../constants'
import type { NotificationDto, PageResponse } from '../types/api'

export const notificationService = {
  list: (page = 0, size = 20) =>
    apiClient.get<PageResponse<NotificationDto>>(API_ROUTES.NOTIFICATIONS.LIST, { params: { page, size } }),
  markRead: (id: number) => apiClient.patch<NotificationDto>(API_ROUTES.NOTIFICATIONS.MARK_READ(id)),
  markAllRead: () => apiClient.patch(API_ROUTES.NOTIFICATIONS.MARK_ALL_READ),
}
