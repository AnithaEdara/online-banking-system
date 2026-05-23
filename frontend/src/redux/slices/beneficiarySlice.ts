import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface beneficiaryState {
  items: unknown[]
  loading: boolean
  error: string | null
  
}

const initialState: beneficiaryState = {
  items: [],
  loading: false,
  error: null as string | null,
  
}

const beneficiarySlice = createSlice({
  name: 'beneficiary',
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

export const { setLoading, setError, reset } = beneficiarySlice.actions
export default beneficiarySlice.reducer
