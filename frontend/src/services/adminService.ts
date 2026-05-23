import apiClient from './apiClient'
import { API_ROUTES } from '../constants'
import type { AccountDto, AdminDashboardDto, PageResponse, ReportDto, TransactionDto, UserDto } from '../types/api'

export const adminService = {
  getStats: () => apiClient.get<AdminDashboardDto>(API_ROUTES.ADMIN.STATS),
  getUsers: (params?: { search?: string; page?: number; size?: number }) =>
    apiClient.get<PageResponse<UserDto>>(API_ROUTES.ADMIN.USERS, { params }),
  updateUser: (id: number, payload: Record<string, unknown>) =>
    apiClient.put<UserDto>(API_ROUTES.ADMIN.USER(id), payload),
  freezeUser: (id: number) => apiClient.patch<UserDto>(API_ROUTES.ADMIN.FREEZE(id)),
  unfreezeUser: (id: number) => apiClient.patch<UserDto>(API_ROUTES.ADMIN.UNFREEZE(id)),
  activateUser: (id: number) => apiClient.patch<UserDto>(API_ROUTES.ADMIN.ACTIVATE(id)),
  deactivateUser: (id: number) => apiClient.patch<UserDto>(API_ROUTES.ADMIN.DEACTIVATE(id)),
  deleteUser: (id: number) => apiClient.delete(API_ROUTES.ADMIN.USER(id)),
  getAccounts: (page = 0, size = 10) =>
    apiClient.get<PageResponse<AccountDto>>(API_ROUTES.ADMIN.ACCOUNTS, { params: { page, size } }),
  getTransactions: (params?: Record<string, unknown>) =>
    apiClient.get<PageResponse<TransactionDto>>(API_ROUTES.ADMIN.TRANSACTIONS, { params }),
  flagTransaction: (id: number) => apiClient.patch<TransactionDto>(API_ROUTES.ADMIN.FLAG_TX(id)),
  getReports: (page = 0, size = 10) =>
    apiClient.get<PageResponse<ReportDto>>(API_ROUTES.ADMIN.REPORTS, { params: { page, size } }),
  generateReport: (type: string, title: string) =>
    apiClient.post<ReportDto>(API_ROUTES.ADMIN.GENERATE_REPORT, { type, title }),
}
