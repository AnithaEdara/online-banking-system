import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface NotificationState {
  items: unknown[]
  loading: boolean
  error: string | null
  unreadCount: number
}

const initialState: NotificationState = {
  items: [],
  loading: false,
  error: null,
  unreadCount: 0,
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload },
    setUnreadCount: (state, action: PayloadAction<number>) => { state.unreadCount = action.payload },
    reset: () => initialState,
  },
})

export const { setLoading, setError, setUnreadCount, reset } = notificationSlice.actions
export default notificationSlice.reducer
