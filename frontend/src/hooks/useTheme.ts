import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '../redux/store'
import { setTheme, toggleTheme, type ThemeMode } from '../redux/slices/themeSlice'

export function useTheme() {
  const dispatch = useDispatch<AppDispatch>()
  const mode = useSelector((state: RootState) => state.theme.mode)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
  }, [mode])

  return {
    mode,
    setTheme: (m: ThemeMode) => dispatch(setTheme(m)),
    toggleTheme: () => dispatch(toggleTheme()),
    isDark: mode === 'dark',
  }
}
