import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TransferDraft } from '../../types/walletTypes';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { clearWalletError, executeTransfer } from '../../Redux/Slices/walletSlice';
import { pushNotification } from '../../Redux/Slices/notificationSlice';
import { ApiMutations } from '../../Services/ApiMutations';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { AppButton } from '../../Components/AppButton';
import { PaymentSheet } from '../../Components/PaymentSheet';
import { AlertModal } from '../../Components/AlertModal';
import { ErrorComponent } from '../../Components/ErrorComponent';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';
import { calculateTransferFee, formatCurrency } from '../../Helpers/formatters';

export const TransfersScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const wallet = useAppSelector(state => state.wallet);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const [recipientName, setRecipientName] = useState('Tariq El-Sayed');
  const [recipientHandle, setRecipientHandle] = useState('@tariq.treasury');
  const [amountText, setAmountText] = useState('250');
  const [note, setNote] = useState('Sprint 14 Architecture Delivery');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const parsedAmount = Number.parseFloat(amountText);
  const draft: TransferDraft | null =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? {
          recipientName: recipientName.trim(),
          recipientHandle: recipientHandle.trim(),
          amount: parsedAmount,
          currency: wallet.currency,
          note: note.trim() || undefined,
        }
      : null;

  const handleReview = (): void => {
    dispatch(clearWalletError());
    setValidationError(null);

    if (!recipientName.trim() || !recipientHandle.trim()) {
      setValidationError(t.transfers.invalidRecipient);
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setValidationError(t.transfers.invalidAmount);
      return;
    }
    const fee = calculateTransferFee(parsedAmount);
    if (parsedAmount + fee > wallet.balance) {
      setValidationError(t.transfers.insufficientFunds);
      return;
    }

    setSheetVisible(true);
  };

  const handleAuthorize = async (): Promise<void> => {
    if (!draft) {
      return;
    }
    setSubmitting(true);
    try {
      const result = await ApiMutations.dispatchEncryptedTransfer(draft);
      dispatch(
        executeTransfer({
          ...draft,
          reference: result.reference,
          createdAt: result.settledAt,
        }),
      );
      dispatch(
        pushNotification({
          id: `ntf-${Date.now()}`,
          title: `Transfer Settled — ${formatCurrency(draft.amount, draft.currency)}`,
          body: `Sent to ${draft.recipientName} (${result.reference})`,
          category: 'transfer',
          createdAt: result.settledAt,
          read: false,
          deepLink: `vaultguard://receipt/${result.reference}`,
        }),
      );
      setSheetVisible(false);
      setSuccessRef(result.reference);
      setAmountText('');
      setNote('');
    } catch {
      setValidationError(t.common.errorFallback);
      setSheetVisible(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenLayout>
      <Text style={[textStyles.h1, { color: palette.textPrimary }]}>{t.transfers.title}</Text>
      <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
        {t.transfers.subtitle}
      </Text>

      <View
        style={[
          styles.balancePill,
          { backgroundColor: palette.primarySoft, borderColor: palette.primary },
        ]}
      >
        <Text style={[textStyles.caption, { color: palette.textSecondary }]}>
          {t.transfers.availableBalance}:{' '}
        </Text>
        <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
          {formatCurrency(wallet.balance, wallet.currency)}
        </Text>
      </View>

      {validationError ? <ErrorComponent message={validationError} /> : null}

      <View
        style={[
          styles.formCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.caption, styles.label, { color: palette.textMuted }]}>
          {t.transfers.recipientName}
        </Text>
        <TextInput
          value={recipientName}
          onChangeText={setRecipientName}
          placeholder="Recipient full name"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.textPrimary,
            },
          ]}
        />

        <Text style={[textStyles.caption, styles.label, { color: palette.textMuted }]}>
          {t.transfers.recipientHandle}
        </Text>
        <TextInput
          value={recipientHandle}
          onChangeText={setRecipientHandle}
          autoCapitalize="none"
          placeholder="@handle or IBAN"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.textPrimary,
            },
          ]}
        />

        <Text style={[textStyles.caption, styles.label, { color: palette.textMuted }]}>
          {t.transfers.amountLabel} ({wallet.currency})
        </Text>
        <TextInput
          value={amountText}
          onChangeText={setAmountText}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.textPrimary,
            },
          ]}
        />

        <Text style={[textStyles.caption, styles.label, { color: palette.textMuted }]}>
          {t.transfers.noteLabel}
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t.transfers.notePlaceholder}
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.textPrimary,
            },
          ]}
        />

        <AppButton
          title={t.transfers.reviewTransfer}
          onPress={handleReview}
          style={styles.cta}
        />
      </View>

      <PaymentSheet
        visible={sheetVisible}
        draft={draft}
        loading={submitting}
        onConfirm={() => void handleAuthorize()}
        onClose={() => setSheetVisible(false)}
      />

      <AlertModal
        visible={successRef !== null}
        title={t.transfers.successTitle}
        message={`${t.transfers.successMessage}\nRef: ${successRef ?? ''}`}
        confirmLabel={t.common.done}
        tone="success"
        onConfirm={() => setSuccessRef(null)}
      />
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    marginTop: spacing.xxs,
    marginBottom: spacing.md,
  },
  balancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  formCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  label: {
    marginTop: spacing.sm,
    marginBottom: spacing.xxs,
  },
  input: {
    height: 48,
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  cta: {
    marginTop: spacing.lg,
  },
});

export default TransfersScreen;
