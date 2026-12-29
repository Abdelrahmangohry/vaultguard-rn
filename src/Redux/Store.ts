import { configureStore } from '@reduxjs/toolkit';
import authReducer from './Slices/authSlice';
import walletReducer from './Slices/walletSlice';
import securityReducer from './Slices/securitySlice';
import settingsReducer from './Slices/settingsSlice';
import notificationReducer from './Slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    wallet: walletReducer,
    security: securityReducer,
    settings: settingsReducer,
    notifications: notificationReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: true,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
