export interface UserDto {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  avatarUrl?: string
  emailVerified: boolean
  active: boolean
  frozen: boolean
  roles: string[]
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  user: UserDto
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export interface AccountDto {
  id: number
  accountNumber: string
  accountType: 'CHECKING' | 'SAVINGS'
  balance: number
  currency: string
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED'
  createdAt: string
}

export interface TransactionDto {
  id: number
  reference: string
  fromAccountNumber?: string
  toAccountNumber?: string
  amount: number
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER_OUT' | 'TRANSFER_IN'
  status: string
  description?: string
  flagged: boolean
  createdAt: string
}

export interface BeneficiaryDto {
  id: number
  name: string
  accountNumber: string
  bankName?: string
  nickname?: string
  favorite: boolean
  createdAt: string
}

export interface NotificationDto {
  id: number
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt: string
}

export interface DashboardDto {
  totalBalance: number
  accountCount: number
  transactionCount: number
  unreadNotifications: number
  recentTransactions: TransactionDto[]
  spendingByCategory: Record<string, number>
  monthlyTrend: Array<{ month: string; income: number; expense: number }>
}

export interface AdminDashboardDto {
  totalUsers: number
  activeUsers: number
  frozenUsers: number
  totalAccounts: number
  totalTransactions: number
  flaggedTransactions: number
  totalDeposits: number
  totalBalance: number
  revenueMetrics: number
  transactionTrend: Array<{ month: string; transactions: number; volume: number }>
  userGrowth: Array<{ month: string; users: number }>
}

export interface ReportDto {
  id: number
  type: string
  title: string
  data: Record<string, unknown>
  generatedBy: string
  createdAt: string
}

export interface ApiError {
  message: string
  fieldErrors?: Record<string, string>
}

export interface MessageResponse {
  message: string
  token?: string
}
