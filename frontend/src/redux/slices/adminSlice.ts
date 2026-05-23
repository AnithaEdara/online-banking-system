import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface AdminState {
  items: unknown[]
  loading: boolean
  error: string | null
  stats: Record<string, number> | null
}

const initialState: AdminState = {
  items: [],
  loading: false,
  error: null,
  stats: null,
}

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload },
    setStats: (state, action: PayloadAction<Record<string, number> | null>) => { state.stats = action.payload },
    reset: () => initialState,
  },
})

export const { setLoading, setError, setStats, reset } = adminSlice.actions
export default adminSlice.reducer
