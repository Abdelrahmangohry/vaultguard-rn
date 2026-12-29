import type { CurrencyCode } from '../types/walletTypes';
import { APP_CONFIG } from '../utils/Constants';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  EGP: 'EGP ',
  SAR: 'SAR ',
  AED: 'AED ',
};

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'USD',
  showSign = false,
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const absFormatted = Math.abs(safeAmount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol = CURRENCY_SYMBOLS[currency] ?? '$';

  if (safeAmount < 0) {
    return `-${symbol}${absFormatted}`;
  }
  if (showSign && safeAmount > 0) {
    return `+${symbol}${absFormatted}`;
  }
  return `${symbol}${absFormatted}`;
}

export function calculateTransferFee(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0;
  }
  const raw = amount * APP_CONFIG.TRANSFER_FEE_RATE;
  const clamped = Math.min(APP_CONFIG.TRANSFER_FEE_MAX, Math.max(APP_CONFIG.TRANSFER_FEE_MIN, raw));
  return Math.round(clamped * 100) / 100;
}

export function formatShortDate(isoDate: string, locale: 'en' | 'ar' = 'en'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) {
    return email;
  }
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}***@${domain}`;
}
