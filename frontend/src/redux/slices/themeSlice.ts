import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'

export type ThemeMode = 'light' | 'dark'

const stored = localStorage.getItem(STORAGE_KEYS.THEME) as ThemeMode | null
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const initialMode: ThemeMode = stored ?? (prefersDark ? 'dark' : 'light')

interface ThemeState { mode: ThemeMode }

const themeSlice = createSlice({
  name: 'theme',
  initialState: { mode: initialMode } as ThemeState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload
      localStorage.setItem(STORAGE_KEYS.THEME, action.payload)
      document.documentElement.setAttribute('data-theme', action.payload)
    },
    toggleTheme: (state) => {
      const next = state.mode === 'dark' ? 'light' : 'dark'
      state.mode = next
      localStorage.setItem(STORAGE_KEYS.THEME, next)
      document.documentElement.setAttribute('data-theme', next)
    },
  },
})

export const { setTheme, toggleTheme } = themeSlice.actions
export default themeSlice.reducer
