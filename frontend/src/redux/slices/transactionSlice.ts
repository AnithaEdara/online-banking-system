import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface transactionState {
  items: unknown[]
  loading: boolean
  error: string | null
  
}

const initialState: transactionState = {
  items: [],
  loading: false,
  error: null as string | null,
  
}

const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    reset: () => initialState,
  },
})

export const { setLoading, setError, reset } = transactionSlice.actions
export default transactionSlice.reducer
