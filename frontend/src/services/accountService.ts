import apiClient from './apiClient'
import { API_ROUTES } from '../constants'
import type { AccountDto, DashboardDto } from '../types/api'

export const accountService = {
  list: () => apiClient.get<AccountDto[]>(API_ROUTES.ACCOUNTS.LIST),
  get: (id: number) => apiClient.get<AccountDto>(API_ROUTES.ACCOUNTS.DETAIL(id)),
  create: (accountType: 'CHECKING' | 'SAVINGS') =>
    apiClient.post<AccountDto>(API_ROUTES.ACCOUNTS.CREATE, { accountType }),
  deposit: (id: number, amount: number, description?: string) =>
    apiClient.post<AccountDto>(API_ROUTES.ACCOUNTS.DEPOSIT(id), { amount, description }),
  withdraw: (id: number, amount: number, description?: string) =>
    apiClient.post<AccountDto>(API_ROUTES.ACCOUNTS.WITHDRAW(id), { amount, description }),
}

export const dashboardService = {
  get: () => apiClient.get<DashboardDto>(API_ROUTES.DASHBOARD),
}
