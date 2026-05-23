import apiClient from './apiClient'
import { API_ROUTES } from '../constants'
import type { PageResponse, TransactionDto } from '../types/api'

export const transactionService = {
  list: (params?: {
    type?: string
    fromDate?: string
    toDate?: string
    search?: string
    page?: number
    size?: number
  }) => apiClient.get<PageResponse<TransactionDto>>(API_ROUTES.TRANSACTIONS.LIST, { params }),

  transfer: (payload: {
    fromAccountId: number
    toAccountNumber: string
    amount: number
    description?: string
  }) => apiClient.post<TransactionDto>(API_ROUTES.TRANSACTIONS.TRANSFER, payload),

  get: (id: number) => apiClient.get<TransactionDto>(API_ROUTES.TRANSACTIONS.DETAIL(id)),

  downloadStatement: (accountId: number, fromDate: string, toDate: string) =>
    apiClient.get(API_ROUTES.TRANSACTIONS.STATEMENT, {
      params: { accountId, fromDate, toDate },
      responseType: 'blob',
    }),
}
