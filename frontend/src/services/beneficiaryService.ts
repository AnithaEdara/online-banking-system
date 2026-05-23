import apiClient from './apiClient'
import { API_ROUTES } from '../constants'
import type { BeneficiaryDto } from '../types/api'

export const beneficiaryService = {
  list: () => apiClient.get<BeneficiaryDto[]>(API_ROUTES.BENEFICIARIES.LIST),
  create: (payload: {
    name: string
    accountNumber: string
    bankName?: string
    nickname?: string
    favorite?: boolean
  }) => apiClient.post<BeneficiaryDto>(API_ROUTES.BENEFICIARIES.CREATE, payload),
  update: (id: number, payload: Record<string, unknown>) =>
    apiClient.put<BeneficiaryDto>(API_ROUTES.BENEFICIARIES.UPDATE(id), payload),
  toggleFavorite: (id: number) =>
    apiClient.patch<BeneficiaryDto>(API_ROUTES.BENEFICIARIES.FAVORITE(id)),
  delete: (id: number) => apiClient.delete(API_ROUTES.BENEFICIARIES.DELETE(id)),
}
