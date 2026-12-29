export type CurrencyCode = 'USD' | 'EUR' | 'EGP' | 'SAR' | 'AED';

export type TransactionType = 'credit' | 'debit';

export type TransactionCategory =
  | 'transfer'
  | 'payout'
  | 'subscription'
  | 'utilities'
  | 'travel'
  | 'security_fee'
  | 'card_topup';

export type TransactionStatus = 'completed' | 'pending' | 'failed' | 'flagged';

export interface WalletTransaction {
  id: string;
  reference: string;
  title: string;
  counterparty: string;
  counterpartyHandle: string;
  amount: number;
  currency: CurrencyCode;
  type: TransactionType;
  category: TransactionCategory;
  status: TransactionStatus;
  createdAt: string;
  note?: string;
  cardLast4?: string;
  fee: number;
}

export type VirtualCardStatus = 'active' | 'frozen' | 'expired';

export type CardNetwork = 'VISA' | 'MASTERCARD';

export interface VirtualCardModel {
  id: string;
  label: string;
  holderName: string;
  maskedPan: string;
  last4: string;
  expiry: string;
  network: CardNetwork;
  status: VirtualCardStatus;
  monthlyLimit: number;
  monthlySpent: number;
  currency: CurrencyCode;
  accentGradient: [string, string];
  contactlessEnabled: boolean;
  onlinePaymentsEnabled: boolean;
}

export interface TransferDraft {
  recipientName: string;
  recipientHandle: string;
  amount: number;
  currency: CurrencyCode;
  note?: string;
  category?: TransactionCategory;
}

export interface AnalyticsBucket {
  label: string;
  income: number;
  expense: number;
}

export interface SpendingBreakdownItem {
  category: TransactionCategory;
  amount: number;
  percentage: number;
  color: string;
}

export interface WalletNotification {
  id: string;
  title: string;
  body: string;
  category: 'security' | 'transfer' | 'card' | 'system';
  createdAt: string;
  read: boolean;
  deepLink?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  handle: string;
  email: string;
  phone: string;
  tier: 'Standard' | 'Enterprise' | 'Private';
  kycVerified: boolean;
  biometricEnabled: boolean;
  twoFactorEnabled: boolean;
}
