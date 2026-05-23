import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Role } from '../../constants'
import type { UserDto } from '../../types/api'

export interface AuthUser {
  id: number
  username: string
  email: string
  fullName: string
  role: Role
  avatarUrl?: string
  roles: string[]
}

export function mapUserDto(user: UserDto): AuthUser {
  const role = user.roles.includes('ADMIN') ? 'ADMIN' : 'USER'
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: `${user.firstName} ${user.lastName}`,
    role: role as Role,
    avatarUrl: user.avatarUrl,
    roles: user.roles,
  }
}

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: !!localStorage.getItem('nova_access_token'),
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload
      state.isAuthenticated = true
      state.error = null
    },
    clearCredentials: (state) => {
      state.user = null
      state.isAuthenticated = false
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
  },
})

export const { setCredentials, clearCredentials, setLoading, setError } = authSlice.actions
export default authSlice.reducer
