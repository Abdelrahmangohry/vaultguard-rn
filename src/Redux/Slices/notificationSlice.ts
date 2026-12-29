import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { WalletNotification } from '../../types/walletTypes';

export interface NotificationState {
  items: WalletNotification[];
}

const initialState: NotificationState = {
  items: [
    {
      id: 'ntf-1',
      title: 'Device Integrity Verified',
      body: 'Zero-trust runtime scan passed with 0 tamper or hook indicators.',
      category: 'security',
      createdAt: '2026-12-29T09:00:00.000Z',
      read: false,
      deepLink: 'vaultguard://settings/security',
    },
    {
      id: 'ntf-2',
      title: 'Payout Credited — $4,250.00',
      body: 'Northstar FinTech Ltd. settled Q4 Mobile Security Architecture Audit.',
      category: 'transfer',
      createdAt: '2026-12-28T10:21:00.000Z',
      read: false,
      deepLink: 'vaultguard://receipt/VG-2026-88412',
    },
    {
      id: 'ntf-3',
      title: 'Virtual Card Limit Updated',
      body: 'VaultGuard Titanium (*4829) monthly spending ceiling verified at $10,000.',
      category: 'card',
      createdAt: '2026-12-26T18:15:00.000Z',
      read: true,
      deepLink: 'vaultguard://cards/card-vg-01',
    },
  ],
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    pushNotification(state, action: PayloadAction<WalletNotification>) {
      state.items.unshift(action.payload);
    },
    markNotificationRead(state, action: PayloadAction<string>) {
      const target = state.items.find(item => item.id === action.payload);
      if (target) {
        target.read = true;
      }
    },
    markAllNotificationsRead(state) {
      state.items.forEach(item => {
        item.read = true;
      });
    },
  },
});

export const {
  pushNotification,
  markNotificationRead,
  markAllNotificationsRead,
} = notificationSlice.actions;

export default notificationSlice.reducer;
