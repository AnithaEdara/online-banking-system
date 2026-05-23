import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import themeReducer from './slices/themeSlice'
import accountReducer from './slices/accountSlice'
import transactionReducer from './slices/transactionSlice'
import beneficiaryReducer from './slices/beneficiarySlice'
import notificationReducer from './slices/notificationSlice'
import adminReducer from './slices/adminSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    account: accountReducer,
    transaction: transactionReducer,
    beneficiary: beneficiaryReducer,
    notification: notificationReducer,
    admin: adminReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
