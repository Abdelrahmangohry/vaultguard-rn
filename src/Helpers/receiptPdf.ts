import type { WalletTransaction } from '../types/walletTypes';
import type { SupportedLocale } from '../utils/i18n';
import { formatCurrency } from './formatters';

export interface ReceiptDocument {
  fileName: string;
  mimeType: 'text/html';
  auditFingerprint: string;
  html: string;
}

/**
 * Escapes untrusted dynamic text before injecting into printable HTML receipts
 * to prevent HTML/script injection via transaction notes or counterparty names.
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Deterministic lightweight integrity fingerprint for receipt audit trails.
 */
export function computeAuditFingerprint(tx: WalletTransaction): string {
  const canonical = `${tx.id}|${tx.reference}|${tx.amount.toFixed(2)}|${tx.currency}|${tx.createdAt}`;
  let hash = 2166136261;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `VG-${(hash >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

/**
 * Builds a clean, print-ready HTML/PDF transaction receipt supporting both
 * English (LTR) and Arabic (RTL) layouts.
 */
export function generateTransactionReceiptHtml(
  tx: WalletTransaction,
  accountHolder: string,
  locale: SupportedLocale = 'en',
): ReceiptDocument {
  const isRtl = locale === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';
  const fingerprint = computeAuditFingerprint(tx);

  const labels = isRtl
    ? {
        heading: 'إيصال عملية مالية معتمد',
        subtitle: 'فولت جارد — سجل تدقيق مشفّر',
        status: 'الحالة',
        reference: 'الرقم المرجعي',
        date: 'التاريخ',
        holder: 'صاحب الحساب',
        counterparty: 'الطرف المقابل',
        amount: 'قيمة العملية',
        fee: 'رسوم الشبكة',
        total: 'الإجمالي',
        note: 'ملاحظة',
        fingerprint: 'بصمة التدقيق',
        footer: 'تم إنشاء هذا الإيصال إلكترونياً عبر VaultGuard ولا يتطلب توقيعاً ورقياً.',
      }
    : {
        heading: 'Official Transaction Receipt',
        subtitle: 'VaultGuard — Cryptographic Audit Trail',
        status: 'Status',
        reference: 'Reference ID',
        date: 'Timestamp (UTC)',
        holder: 'Account Holder',
        counterparty: 'Counterparty',
        amount: 'Transaction Amount',
        fee: 'Network Fee',
        total: 'Total Settled',
        note: 'Reference Note',
        fingerprint: 'Audit Fingerprint',
        footer: 'Generated electronically by VaultGuard Enterprise Mobile Architecture.',
      };

  const totalAmount = tx.type === 'debit' ? tx.amount + tx.fee : tx.amount;
  const formattedAmount = formatCurrency(
    tx.type === 'debit' ? -tx.amount : tx.amount,
    tx.currency,
    true,
  );
  const formattedFee = formatCurrency(tx.fee, tx.currency);
  const formattedTotal = formatCurrency(totalAmount, tx.currency);

  const html = `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VaultGuard Receipt ${escapeHtml(tx.reference)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0B1325; color: #0F172A; margin: 0; padding: 32px; }
    .card { max-width: 560px; margin: 0 auto; background: #FFFFFF; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 50px rgba(2, 6, 23, 0.35); }
    .header { background: linear-gradient(135deg, #4F46E5, #06B6D4); color: #FFFFFF; padding: 28px; }
    .header h1 { margin: 0 0 6px; font-size: 20px; }
    .header p { margin: 0; font-size: 13px; opacity: 0.9; }
    .amount-box { padding: 24px 28px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; text-align: center; }
    .amount { font-size: 32px; font-weight: 800; color: #0F172A; margin: 0; }
    .badge { display: inline-block; margin-top: 8px; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #DCFCE7; color: #166534; text-transform: uppercase; }
    .rows { padding: 20px 28px; }
    .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #F1F5F9; font-size: 14px; gap: 16px; }
    .row:last-child { border-bottom: none; }
    .label { color: #64748B; }
    .value { font-weight: 600; color: #0F172A; }
    .mono { font-family: Consolas, monospace; }
    .footer { background: #F8FAFC; padding: 16px 28px; font-size: 11px; color: #64748B; text-align: center; border-top: 1px solid #E2E8F0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>${escapeHtml(labels.heading)}</h1>
      <p>${escapeHtml(labels.subtitle)}</p>
    </div>
    <div class="amount-box">
      <p class="amount">${escapeHtml(formattedAmount)}</p>
      <span class="badge">${escapeHtml(tx.status)}</span>
    </div>
    <div class="rows">
      <div class="row"><span class="label">${escapeHtml(labels.reference)}</span><span class="value mono">${escapeHtml(tx.reference)}</span></div>
      <div class="row"><span class="label">${escapeHtml(labels.date)}</span><span class="value">${escapeHtml(tx.createdAt)}</span></div>
      <div class="row"><span class="label">${escapeHtml(labels.holder)}</span><span class="value">${escapeHtml(accountHolder)}</span></div>
      <div class="row"><span class="label">${escapeHtml(labels.counterparty)}</span><span class="value">${escapeHtml(tx.counterparty)} (${escapeHtml(tx.counterpartyHandle)})</span></div>
      <div class="row"><span class="label">${escapeHtml(labels.amount)}</span><span class="value">${escapeHtml(formattedAmount)}</span></div>
      <div class="row"><span class="label">${escapeHtml(labels.fee)}</span><span class="value">${escapeHtml(formattedFee)}</span></div>
      <div class="row"><span class="label">${escapeHtml(labels.total)}</span><span class="value">${escapeHtml(formattedTotal)}</span></div>
      ${tx.note ? `<div class="row"><span class="label">${escapeHtml(labels.note)}</span><span class="value">${escapeHtml(tx.note)}</span></div>` : ''}
      <div class="row"><span class="label">${escapeHtml(labels.fingerprint)}</span><span class="value mono">${escapeHtml(fingerprint)}</span></div>
    </div>
    <div class="footer">${escapeHtml(labels.footer)}</div>
  </div>
</body>
</html>`;

  const safeRef = tx.reference.replace(/[^A-Za-z0-9_-]/g, '_');

  return {
    fileName: `VaultGuard_Receipt_${safeRef}.html`,
    mimeType: 'text/html',
    auditFingerprint: fingerprint,
    html,
  };
}
