import type { TransferDraft } from '../types/walletTypes';
import { APP_CONFIG } from '../utils/Constants';

export interface AuthSessionResponse {
  sessionToken: string;
  expiresAt: string;
}

export interface TransferDispatchResponse {
  reference: string;
  settledAt: string;
}

/**
 * Showcase mutation layer simulating deterministic latency and validation
 * without depending on private external infrastructure.
 */
export const ApiMutations = {
  async authenticateWithPin(email: string, pin: string): Promise<AuthSessionResponse> {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 250));

    const trimmedEmail = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    const isValidPin = /^\d{6}$/.test(pin);

    if (!isValidEmail || !isValidPin) {
      throw new Error('INVALID_CREDENTIALS');
    }

    if (pin !== APP_CONFIG.DEMO_PIN) {
      throw new Error('PIN_MISMATCH');
    }

    return {
      sessionToken: `vg_live_demo_${Date.now().toString(36)}`,
      expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
    };
  },

  async dispatchEncryptedTransfer(draft: TransferDraft): Promise<TransferDispatchResponse> {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 300));

    if (!draft.recipientName.trim() || !draft.recipientHandle.trim()) {
      throw new Error('INVALID_RECIPIENT');
    }
    if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
      throw new Error('INVALID_AMOUNT');
    }

    return {
      reference: `VG-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`,
      settledAt: new Date().toISOString(),
    };
  },
};
