import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  AnalyticsBucket,
  CurrencyCode,
  TransferDraft,
  VirtualCardModel,
  WalletTransaction,
} from '../../types/walletTypes';
import { calculateTransferFee } from '../../Helpers/formatters';

export interface WalletState {
  balance: number;
  currency: CurrencyCode;
  monthlyGrowthPct: number;
  transactions: WalletTransaction[];
  cards: VirtualCardModel[];
  analytics: AnalyticsBucket[];
  isLoading: boolean;
  lastError: string | null;
  lastTransferReference: string | null;
}

export const INITIAL_WALLET_STATE: WalletState = {
  balance: 24850.0,
  currency: 'USD',
  monthlyGrowthPct: 12.4,
  isLoading: false,
  lastError: null,
  lastTransferReference: null,
  cards: [
    {
      id: 'card-vg-01',
      label: 'VaultGuard Titanium',
      holderName: 'ABDELRAHMAN A.',
      maskedPan: '4532  ••••  ••••  4829',
      last4: '4829',
      expiry: '09/29',
      network: 'VISA',
      status: 'active',
      monthlyLimit: 10000,
      monthlySpent: 3420,
      currency: 'USD',
      accentGradient: ['#4F46E5', '#06B6D4'],
      contactlessEnabled: true,
      onlinePaymentsEnabled: true,
    },
    {
      id: 'card-vg-02',
      label: 'Cloud Ops Virtual',
      holderName: 'ABDELRAHMAN A.',
      maskedPan: '5399  ••••  ••••  9104',
      last4: '9104',
      expiry: '11/28',
      network: 'MASTERCARD',
      status: 'active',
      monthlyLimit: 4500,
      monthlySpent: 1280,
      currency: 'USD',
      accentGradient: ['#0F172A', '#334155'],
      contactlessEnabled: false,
      onlinePaymentsEnabled: true,
    },
  ],
  transactions: [
    {
      id: 'tx-1001',
      reference: 'VG-2026-88412',
      title: 'Enterprise Advisory Payout',
      counterparty: 'Northstar FinTech Ltd.',
      counterpartyHandle: '@northstar.treasury',
      amount: 4250.0,
      currency: 'USD',
      type: 'credit',
      category: 'payout',
      status: 'completed',
      createdAt: '2026-12-28T10:20:00.000Z',
      note: 'Q4 Mobile Security Architecture Audit',
      fee: 0,
    },
    {
      id: 'tx-1002',
      reference: 'VG-2026-88390',
      title: 'Cloud Infrastructure Cluster',
      counterparty: 'Atlas Cloud Services',
      counterpartyHandle: '@atlas.billing',
      amount: 340.0,
      currency: 'USD',
      type: 'debit',
      category: 'subscription',
      status: 'completed',
      createdAt: '2026-12-27T16:45:00.000Z',
      cardLast4: '9104',
      fee: 0.85,
    },
    {
      id: 'tx-1003',
      reference: 'VG-2026-88355',
      title: 'Milestone Settlement',
      counterparty: 'Omar Mansour',
      counterpartyHandle: '@omar.design',
      amount: 950.0,
      currency: 'USD',
      type: 'debit',
      category: 'transfer',
      status: 'completed',
      createdAt: '2026-12-25T13:10:00.000Z',
      note: 'Design system icons & RTL polish',
      fee: 2.38,
    },
    {
      id: 'tx-1004',
      reference: 'VG-2026-88291',
      title: 'Executive Travel Booking',
      counterparty: 'Meridian Airways',
      counterpartyHandle: '@meridian.air',
      amount: 620.0,
      currency: 'USD',
      type: 'debit',
      category: 'travel',
      status: 'completed',
      createdAt: '2026-12-21T09:05:00.000Z',
      cardLast4: '4829',
      fee: 1.55,
    },
  ],
  analytics: [
    { label: 'Jul', income: 6400, expense: 3100 },
    { label: 'Aug', income: 7150, expense: 3450 },
    { label: 'Sep', income: 6890, expense: 2980 },
    { label: 'Oct', income: 8200, expense: 3920 },
    { label: 'Nov', income: 7950, expense: 3610 },
    { label: 'Dec', income: 9420, expense: 4120 },
  ],
};

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

const walletSlice = createSlice({
  name: 'wallet',
  initialState: INITIAL_WALLET_STATE,
  reducers: {
    setWalletLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    clearWalletError(state) {
      state.lastError = null;
    },
    executeTransfer(
      state,
      action: PayloadAction<TransferDraft & { reference?: string; createdAt?: string }>,
    ) {
      const { recipientName, recipientHandle, amount, currency, note, category } = action.payload;
      if (!recipientName.trim() || !recipientHandle.trim()) {
        state.lastError = 'INVALID_RECIPIENT';
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        state.lastError = 'INVALID_AMOUNT';
        return;
      }

      const fee = calculateTransferFee(amount);
      const totalDebit = roundCurrency(amount + fee);

      if (totalDebit > state.balance) {
        state.lastError = 'INSUFFICIENT_FUNDS';
        return;
      }

      const reference =
        action.payload.reference ??
        `VG-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

      const newTx: WalletTransaction = {
        id: `tx-${Date.now()}`,
        reference,
        title: `Transfer to ${recipientName.trim()}`,
        counterparty: recipientName.trim(),
        counterpartyHandle: recipientHandle.trim(),
        amount: roundCurrency(amount),
        currency,
        type: 'debit',
        category: category ?? 'transfer',
        status: 'completed',
        createdAt: action.payload.createdAt ?? new Date().toISOString(),
        note: note?.trim() || undefined,
        fee,
      };

      state.balance = roundCurrency(state.balance - totalDebit);
      state.transactions.unshift(newTx);
      state.lastError = null;
      state.lastTransferReference = reference;
    },
    recordIncomingCredit(
      state,
      action: PayloadAction<{
        title: string;
        counterparty: string;
        counterpartyHandle: string;
        amount: number;
        note?: string;
      }>,
    ) {
      const { title, counterparty, counterpartyHandle, amount, note } = action.payload;
      if (!Number.isFinite(amount) || amount <= 0) {
        return;
      }
      const rounded = roundCurrency(amount);
      const reference = `VG-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

      state.balance = roundCurrency(state.balance + rounded);
      state.transactions.unshift({
        id: `tx-${Date.now()}`,
        reference,
        title,
        counterparty,
        counterpartyHandle,
        amount: rounded,
        currency: state.currency,
        type: 'credit',
        category: 'payout',
        status: 'completed',
        createdAt: new Date().toISOString(),
        note,
        fee: 0,
      });
    },
    toggleCardFreeze(state, action: PayloadAction<string>) {
      const card = state.cards.find(item => item.id === action.payload);
      if (!card || card.status === 'expired') {
        return;
      }
      card.status = card.status === 'frozen' ? 'active' : 'frozen';
    },
    adjustCardMonthlyLimit(
      state,
      action: PayloadAction<{ cardId: string; delta: number }>,
    ) {
      const card = state.cards.find(item => item.id === action.payload.cardId);
      if (!card) {
        return;
      }
      const nextLimit = card.monthlyLimit + action.payload.delta;
      card.monthlyLimit = Math.max(500, Math.min(50000, nextLimit));
    },
    toggleCardChannel(
      state,
      action: PayloadAction<{ cardId: string; channel: 'contactless' | 'online' }>,
    ) {
      const card = state.cards.find(item => item.id === action.payload.cardId);
      if (!card) {
        return;
      }
      if (action.payload.channel === 'contactless') {
        card.contactlessEnabled = !card.contactlessEnabled;
      } else {
        card.onlinePaymentsEnabled = !card.onlinePaymentsEnabled;
      }
    },
    resetWalletState() {
      return INITIAL_WALLET_STATE;
    },
  },
});

export const {
  setWalletLoading,
  clearWalletError,
  executeTransfer,
  recordIncomingCredit,
  toggleCardFreeze,
  adjustCardMonthlyLimit,
  toggleCardChannel,
  resetWalletState,
} = walletSlice.actions;

export default walletSlice.reducer;
