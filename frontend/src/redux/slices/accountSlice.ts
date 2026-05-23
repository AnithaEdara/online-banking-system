import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface AccountState {
  items: unknown[]
  loading: boolean
  error: string | null
  selectedId: string | null
}

const initialState: AccountState = {
  items: [],
  loading: false,
  error: null,
  selectedId: null,
}

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload },
    setSelectedId: (state, action: PayloadAction<string | null>) => { state.selectedId = action.payload },
    reset: () => initialState,
  },
})

export const { setLoading, setError, setSelectedId, reset } = accountSlice.actions
export default accountSlice.reducer
