import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '../redux/store'
import { clearCredentials, setCredentials, setLoading, setError, mapUserDto } from '../redux/slices/authSlice'
import { authService, type LoginPayload, type RegisterPayload } from '../services/authService'
import { userService } from '../services/authService'
import { STORAGE_KEYS } from '../constants'

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>()
  const auth = useSelector((state: RootState) => state.auth)

  const persistAuth = useCallback(
    (data: { accessToken: string; refreshToken: string; user: Parameters<typeof mapUserDto>[0] }) => {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken)
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken)
      dispatch(setCredentials(mapUserDto(data.user)))
    },
    [dispatch],
  )

  const login = useCallback(
    async (payload: LoginPayload) => {
      dispatch(setLoading(true))
      dispatch(setError(null))
      try {
        const { data } = await authService.login(payload)
        persistAuth(data)
        return mapUserDto(data.user)
      } catch (e: unknown) {
        const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Login failed'
        dispatch(setError(msg))
        throw e
      } finally {
        dispatch(setLoading(false))
      }
    },
    [dispatch, persistAuth],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      dispatch(setLoading(true))
      dispatch(setError(null))
      try {
        const { data } = await authService.register(payload)
        persistAuth(data)
        return mapUserDto(data.user)
      } catch (e: unknown) {
        const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Registration failed'
        dispatch(setError(msg))
        throw e
      } finally {
        dispatch(setLoading(false))
      }
    },
    [dispatch, persistAuth],
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      /* ignore */
    } finally {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
      dispatch(clearCredentials())
    }
  }, [dispatch])

  const restoreSession = useCallback(async () => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    if (!token) return
    try {
      const { data } = await userService.getMe()
      dispatch(setCredentials(mapUserDto(data)))
    } catch {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
      dispatch(clearCredentials())
    }
  }, [dispatch])

  useEffect(() => {
    if (!auth.user && auth.isAuthenticated) {
      restoreSession()
    }
  }, [auth.user, auth.isAuthenticated, restoreSession])

  return { ...auth, login, register, logout, restoreSession }
}
