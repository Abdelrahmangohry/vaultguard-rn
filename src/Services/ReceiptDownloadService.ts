import { Share } from 'react-native';
import type { WalletTransaction } from '../types/walletTypes';
import type { SupportedLocale } from '../utils/i18n';
import {
  generateTransactionReceiptHtml,
  type ReceiptDocument,
} from '../Helpers/receiptPdf';

export interface ReceiptExportOutcome {
  exported: boolean;
  document: ReceiptDocument;
}

/**
 * Generates an audit-ready HTML/PDF transaction receipt and invokes the native
 * OS Share sheet so users can save, print to PDF, or send to accounting.
 */
export async function exportTransactionReceipt(
  transaction: WalletTransaction,
  accountHolder: string,
  locale: SupportedLocale = 'en',
): Promise<ReceiptExportOutcome> {
  const document = generateTransactionReceiptHtml(transaction, accountHolder, locale);

  try {
    await Share.share({
      title: document.fileName,
      message: `VaultGuard Receipt ${transaction.reference} (${document.auditFingerprint})\nAmount: ${transaction.amount.toFixed(2)} ${transaction.currency}\nCounterparty: ${transaction.counterparty}`,
    });
    return { exported: true, document };
  } catch {
    return { exported: false, document };
  }
}
