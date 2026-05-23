export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
    RESEND_VERIFICATION: '/auth/resend-verification',
  },
  USERS: {
    ME: '/users/me',
    PASSWORD: '/users/me/password',
    AVATAR: '/users/me/avatar',
  },
  DASHBOARD: '/dashboard',
  ACCOUNTS: {
    LIST: '/accounts',
    DETAIL: (id: number) => `/accounts/${id}`,
    CREATE: '/accounts',
    DEPOSIT: (id: number) => `/accounts/${id}/deposit`,
    WITHDRAW: (id: number) => `/accounts/${id}/withdraw`,
  },
  TRANSACTIONS: {
    LIST: '/transactions',
    TRANSFER: '/transactions/transfer',
    DETAIL: (id: number) => `/transactions/${id}`,
    STATEMENT: '/transactions/statement',
  },
  BENEFICIARIES: {
    LIST: '/beneficiaries',
    CREATE: '/beneficiaries',
    UPDATE: (id: number) => `/beneficiaries/${id}`,
    FAVORITE: (id: number) => `/beneficiaries/${id}/favorite`,
    DELETE: (id: number) => `/beneficiaries/${id}`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: number) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
  },
  ADMIN: {
    STATS: '/admin/dashboard/stats',
    USERS: '/admin/users',
    USER: (id: number) => `/admin/users/${id}`,
    FREEZE: (id: number) => `/admin/users/${id}/freeze`,
    UNFREEZE: (id: number) => `/admin/users/${id}/unfreeze`,
    ACTIVATE: (id: number) => `/admin/users/${id}/activate`,
    DEACTIVATE: (id: number) => `/admin/users/${id}/deactivate`,
    ACCOUNTS: '/admin/accounts',
    TRANSACTIONS: '/admin/transactions',
    FLAG_TX: (id: number) => `/admin/transactions/${id}/flag`,
    REPORTS: '/admin/reports',
    GENERATE_REPORT: '/admin/reports/generate',
  },
} as const

export const ROLES = { USER: 'USER', ADMIN: 'ADMIN' } as const
export type Role = (typeof ROLES)[keyof typeof ROLES]

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'nova_access_token',
  REFRESH_TOKEN: 'nova_refresh_token',
  THEME: 'nova_theme',
} as const

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  ACCOUNTS: '/accounts',
  TRANSFER: '/transfer',
  TRANSACTIONS: '/transactions',
  BENEFICIARIES: '/beneficiaries',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  ADMIN: {
    DASHBOARD: '/admin',
    USERS: '/admin/users',
    TRANSACTIONS: '/admin/transactions',
    ANALYTICS: '/admin/analytics',
    REPORTS: '/admin/reports',
  },
} as const
